# ------------------------------------------------------------------------------------------------ #

from bottle import Bottle, request, template, static_file, HTTPResponse

from collections import deque

from concurrent.futures import ThreadPoolExecutor

import hashlib, hmac, httpx, json, math, os, random, re, tempfile, threading, time

# ------------------------------------------------------------------------------------------------ #

is_production = False

users = {
    'alice' : 'alice',
    'bob' : 'bob',
    'charlie' : 'charlie',
    'demo' : 'demo',
}

cookie_secret = os.environ.get('COOKIE_SECRET', 'change-this-session-secret')

tmdb_api_key = os.environ.get('TMDB_API_KEY', '')

omdb_api_key = os.environ.get('OMDB_API_KEY', '')

# ------------------------------------------------------------------------------------------------ #

app = Bottle()

database_path = 'database/database.json'
db_lock = threading.Lock()

cache_ttl = 600
cache_max_entries = 512
api_cache = {}
api_cache_lock = threading.Lock()

def cache_get(key):

    now = time.monotonic()

    with api_cache_lock:

        entry = api_cache.get(key)

        if not entry:

            return None

        expires_at, value = entry

        if now >= expires_at:

            del api_cache[key]

            return None

        return value

# ------------------------------------------------------------------------------------------------ #

def cache_set(key, value, ttl = cache_ttl):

    now = time.monotonic()

    with api_cache_lock:

        if len(api_cache) >= cache_max_entries:

            expired = [k for k, (exp, _) in api_cache.items() if now >= exp]

            for k in expired:

                del api_cache[k]

            if len(api_cache) >= cache_max_entries:

                del api_cache[next(iter(api_cache))]

        api_cache[key] = (now + ttl, value)

rate_limits = {
    'login' : (10, 60),
    'logout' : (30, 60),
    'db_save' : (20, 60),
    'tmdb_search' : (30, 60),
    'tmdb_details' : (30, 60),
    'tmdb_global' : (100, 60),
    'page' : (120, 60),
}

rate_limit_buckets = {}
rate_limit_lock = threading.Lock()

# ------------------------------------------------------------------------------------------------ #

def get_client_ip():

    return request.environ.get('REMOTE_ADDR') or 'unknown'

# ------------------------------------------------------------------------------------------------ #

def check_rate_limit(bucket, key):

    limit, window = rate_limits[bucket]

    now = time.monotonic()

    cutoff = now - window

    full_key = f'{bucket}:{key}'

    with rate_limit_lock:

        timestamps = rate_limit_buckets.get(full_key)

        if timestamps is None:

            if len(rate_limit_buckets) >= 2000:

                for k in list(rate_limit_buckets.keys()):

                    k_cutoff = now - rate_limits[k.split(':', 1)[0]][1]

                    q = rate_limit_buckets[k]

                    while q and q[0] <= k_cutoff:

                        q.popleft()

                    if not q:

                        del rate_limit_buckets[k]

            timestamps = deque()

            rate_limit_buckets[full_key] = timestamps

        while timestamps and timestamps[0] <= cutoff:

            timestamps.popleft()

        if len(timestamps) >= limit:

            return max(1, math.ceil(window - (now - timestamps[0])))

        timestamps.append(now)

    return 0

# ------------------------------------------------------------------------------------------------ #

def rate_limit_response(bucket, prefer_user = False, as_json = True):

    user = get_current_user() if prefer_user else None

    key = f'user:{user}' if user else f'ip:{get_client_ip()}'

    retry_after = check_rate_limit(bucket, key)

    if not retry_after and bucket in ('tmdb_search', 'tmdb_details') and user:

        retry_after = check_rate_limit('tmdb_global', 'global')

    if not retry_after:

        return None

    headers = {'Retry-After' : str(retry_after)}

    if as_json:

        return HTTPResponse(body = {'status' : 'error', 'message' : f'Too many requests. Try again in {retry_after}s'}, status = 429, headers = headers)

    return HTTPResponse(body = f'Too many requests. Try again in {retry_after}s', status = 429, headers = headers)

# ------------------------------------------------------------------------------------------------ #

def is_valid_username(username):

    return bool(username and re.fullmatch(r'[a-z0-9]+', username) and username in users)

# ------------------------------------------------------------------------------------------------ #

def load_all_databases():

    if not os.path.exists(database_path):

        return {}

    with open(file = database_path, mode = 'r', encoding = 'utf-8') as file:

        data = json.load(file)

    return {k : (v if isinstance(v, list) else []) for k, v in data.items()} if isinstance(data, dict) else {}

# ------------------------------------------------------------------------------------------------ #

def get_database_version(rows):

    encoded = json.dumps(rows or [], sort_keys = True, ensure_ascii = False).encode('utf-8')

    return hashlib.sha256(encoded).hexdigest()[:16]

# ------------------------------------------------------------------------------------------------ #

def save_user_database(username, items, expected_version = None):

    with db_lock:

        data = load_all_databases()

        current_version = get_database_version(data.get(username, []))

        if expected_version is not None and expected_version != current_version:

            return False, current_version

        data[username] = items

        ordered = {k : data.get(k, []) for k in sorted(set(users) | set(data))}

        sections = []

        for key, rows in ordered.items():

            if rows:

                row_lines = ',\n'.join(f'        {json.dumps(row, ensure_ascii = False, separators = (", ", " : "))}' for row in rows)
                sections.append(f'    {json.dumps(key)} : [\n\n{row_lines}\n\n    ]')

            else:

                sections.append(f'    {json.dumps(key)} : []')

        content = '{\n\n' + ',\n\n'.join(sections) + '\n\n}\n' if sections else '{}\n'

        db_dir = os.path.dirname(database_path) or '.'

        os.makedirs(db_dir, exist_ok = True)

        fd, tmp_path = tempfile.mkstemp(prefix = '.db_', suffix = '.tmp', dir = db_dir)

        try:

            with os.fdopen(fd, mode = 'w', encoding = 'utf-8') as file:

                file.write(content)

                file.flush()

                os.fsync(file.fileno())

            os.replace(tmp_path, database_path)

        except Exception:

            if os.path.exists(tmp_path):

                os.remove(tmp_path)

            raise

        return True, get_database_version(items)

# ------------------------------------------------------------------------------------------------ #

def get_current_user():

    user = request.get_cookie('session_user', secret = cookie_secret)

    return user if isinstance(user, str) and user in users else None

# ------------------------------------------------------------------------------------------------ #

@app.get('/')
def get_home_html_route():

    limited = rate_limit_response('page', as_json = False)

    if limited:

        return limited

    current_user = get_current_user()

    ordered_users = sorted(users, key = lambda name: (name != current_user, name))

    seen_keys = set()

    seen_urls = set()

    poster_pool = []

    with db_lock:

        all_databases = load_all_databases()

    for name in ordered_users:

        for item in all_databases.get(name, []):

            url = re.sub(r'/t/p/[^/]+/', '/t/p/w185/', item.get('poster_url', ''))

            if not url or url in seen_urls:

                continue

            key = extract_imdb_id(item.get('imdb_url', '')) or (item.get('title'), url)

            if key in seen_keys:

                continue

            seen_keys.add(key)

            seen_urls.add(url)

            poster_pool.append({'poster_url' : url})

    diag_rows = []

    row_count = 11

    if poster_pool:

        n = len(poster_pool)

        speed_factors = (1.25, 1.55, 1.35, 1.75, 1.45, 1.65, 1.3, 1.8, 1.5, 1.4, 1.7)

        for i in range(row_count):

            row_items = poster_pool[:]

            random.shuffle(row_items)

            half = row_items if n >= 36 else row_items * ((35 + n) // n)

            duration = max(38, round(len(half) * speed_factors[i % len(speed_factors)], 1))

            direction = 'right' if i % 2 == 0 else 'left'

            diag_rows.append({'half' : half, 'duration' : duration, 'dir' : direction})

    return HTTPResponse(body = template('frontend/index.html', user_names = ordered_users, diag_rows = diag_rows, current_user = current_user), status = 200)

# ------------------------------------------------------------------------------------------------ #

@app.get('/script.js')
def get_script_js_route():

    return static_file('script.js', root = 'frontend', mimetype = 'text/javascript; charset=utf-8')

# ------------------------------------------------------------------------------------------------ #

@app.post('/api/v1/login')
def post_api_v1_login_json_route():

    limited = rate_limit_response('login')

    if limited:

        return limited

    payload = request.json or {}

    if not isinstance(payload, dict):

        return HTTPResponse(body = {'status' : 'error', 'message' : 'Invalid payload'}, status = 400)

    username = str(payload.get('username', '')).strip()

    password = str(payload.get('password', ''))

    if not is_valid_username(username) or not hmac.compare_digest(users[username], password):

        return HTTPResponse(body = {'status' : 'error', 'message' : 'Invalid username or password'}, status = 401)

    res = HTTPResponse(body = {'status' : 'success', 'username' : username}, status = 200)

    res.set_cookie('session_user', username, secret = cookie_secret, path = '/', max_age = 2592000, httponly = True, samesite = 'Lax')

    return res

# ------------------------------------------------------------------------------------------------ #

@app.post('/api/v1/logout')
def post_api_v1_logout_json_route():

    limited = rate_limit_response('logout')

    if limited:

        return limited

    res = HTTPResponse(body = {'status' : 'success'}, status = 200)

    res.delete_cookie('session_user', path = '/')

    return res

# ------------------------------------------------------------------------------------------------ #

def clean_meta(value):

    text = str(value or '').strip()

    return '' if text == '?' else text

# ------------------------------------------------------------------------------------------------ #

@app.post('/api/v1/<username:re:[a-z0-9]+>/database')
def post_api_v1_user_database_json_route(username):

    limited = rate_limit_response('db_save', prefer_user = True)

    if limited:

        return limited

    if not is_valid_username(username):

        return HTTPResponse(body = {'status' : 'error', 'message' : 'User not found'}, status = 404)

    current_user = get_current_user()

    if not current_user:

        return HTTPResponse(body = {'status' : 'error', 'message' : 'Unauthorized'}, status = 401)

    if current_user != username:

        return HTTPResponse(body = {'status' : 'error', 'message' : 'Forbidden'}, status = 403)

    payload = request.json

    expected_version = None

    if isinstance(payload, dict):

        if 'version' in payload:

            expected_version = str(payload.get('version') or '').strip()

        items_payload = payload.get('items')

    else:

        items_payload = payload

    if not isinstance(items_payload, list) or len(items_payload) > 1000:

        return HTTPResponse(body = {'status' : 'error', 'message' : 'Invalid payload'}, status = 400)

    cleaned = []

    for item in items_payload:

        if not isinstance(item, dict):

            return HTTPResponse(body = {'status' : 'error', 'message' : 'Invalid item'}, status = 400)

        title = str(item.get('title', '')).strip()
        year = clean_meta(item.get('year', ''))
        rate_val = clean_meta(item.get('rate', ''))
        time_val = clean_meta(item.get('time', ''))
        poster_url = str(item.get('poster_url', '')).strip()
        imdb_id = extract_imdb_id(str(item.get('imdb_url', '')).strip())
        imdb_url = f'https://www.imdb.com/title/{imdb_id}' if imdb_id else ''
        youtube_url = format_youtube_url(extract_youtube_id(item.get('youtube_url', '')))

        if not title or not re.match(r'^https?://', poster_url, re.I):

            return HTTPResponse(body = {'status' : 'error', 'message' : 'Missing or invalid fields'}, status = 400)

        cleaned.append({'title' : title, 'year' : year, 'rate' : rate_val, 'time' : time_val, 'poster_url' : poster_url, 'imdb_url' : imdb_url, 'youtube_url' : youtube_url})

    saved, current_version = save_user_database(username, cleaned, expected_version = expected_version)

    if not saved:

        return HTTPResponse(body = {'status' : 'error', 'message' : 'This list was updated in another tab. Reload the page before saving.', 'version' : current_version}, status = 409)

    return HTTPResponse(body = {'status' : 'success', 'count' : len(cleaned), 'version' : current_version}, status = 200)

# ------------------------------------------------------------------------------------------------ #

def tmdb_get(path, params = None, bypass_cache = False):

    if not tmdb_api_key:

        return None, 'Set TMDB_API_KEY environment variable or tmdb_api_key in backend/main.py'

    cache_key = ('tmdb', path, tuple(sorted((params or {}).items())))

    cached = None if bypass_cache else cache_get(cache_key)

    if cached is not None:

        return cached, None

    headers = {'Authorization' : f'Bearer {tmdb_api_key}'} if tmdb_api_key.startswith('eyJ') else {}

    query_params = dict(params or {})

    if not tmdb_api_key.startswith('eyJ'):

        query_params['api_key'] = tmdb_api_key

    try:

        response = httpx.get(f'https://api.themoviedb.org/3{path}', params = query_params, headers = headers, timeout = 10)

    except httpx.HTTPError:

        return None, 'TMDB connection failed'

    if response.status_code != 200:

        return None, f'TMDB error ({response.status_code})'

    data = response.json()

    cache_set(cache_key, data)

    return data, None

# ------------------------------------------------------------------------------------------------ #

def extract_original_posters(images_data, orig_lang, limit = 18, fallback_path = ''):

    all_posters = (images_data or {}).get('posters', [])

    selected = [p for p in all_posters if p.get('iso_639_1') == orig_lang]

    if not selected:

        selected = [p for p in all_posters if p.get('iso_639_1') in (None, '', 'en')]

    urls = [f"https://image.tmdb.org/t/p/w780{p['file_path']}" for p in selected[:limit] if p.get('file_path')]

    if not urls and fallback_path:

        urls = [f'https://image.tmdb.org/t/p/w780{fallback_path}']

    return urls

# ------------------------------------------------------------------------------------------------ #

def format_search_result(item):

    media_type = item.get('media_type')

    orig_lang = item.get('original_language') or 'en'

    poster_path = item.get('poster_path')

    poster_url = f'https://image.tmdb.org/t/p/w780{poster_path}' if poster_path and orig_lang == 'en' else ''

    if orig_lang != 'en' and item.get('id'):

        img_data, _ = tmdb_get(f'/{media_type}/{item["id"]}/images', {'include_image_language' : f'{orig_lang},en,null'})

        orig_urls = extract_original_posters(img_data, orig_lang, limit = 1, fallback_path = poster_path)

        poster_url = orig_urls[0] if orig_urls else ''

    title = item.get('title') or item.get('name') or item.get('original_title') or item.get('original_name') or ''

    return {
        'id' : item.get('id'),
        'media_type' : media_type,
        'title' : title,
        'poster_url' : poster_url,
    }

# ------------------------------------------------------------------------------------------------ #

@app.get('/api/v1/tmdb/search')
def get_api_v1_tmdb_search_json_route():

    limited = rate_limit_response('tmdb_search', prefer_user = True)

    if limited:

        return limited

    if not get_current_user():

        return HTTPResponse(body = {'status' : 'error', 'message' : 'Unauthorized'}, status = 401)

    query = request.query.get('q', '').strip()

    if not query:

        return HTTPResponse(body = {'results' : []}, status = 200)

    data, err = tmdb_get('/search/multi', {'query' : query, 'language' : 'en-US', 'include_adult' : 'false'})

    if err:

        return HTTPResponse(body = {'status' : 'error', 'message' : err}, status = 400)

    raw_results = [item for item in data.get('results', []) if item.get('media_type') in ('movie', 'tv')][:10]

    with ThreadPoolExecutor(max_workers = 10) as pool:

        results = list(pool.map(format_search_result, raw_results))

    return HTTPResponse(body = {'results' : results}, status = 200)

# ------------------------------------------------------------------------------------------------ #

def format_runtime(minutes):

    if not isinstance(minutes, int) or minutes <= 0:

        return ''

    hours, mins = divmod(minutes, 60)

    if hours and mins:

        return f'{hours}h {mins:02d}m'

    if hours:

        return f'{hours}h'

    return f'{mins}m'

# ------------------------------------------------------------------------------------------------ #

def format_series_info(seasons, episodes):

    parts = []

    if isinstance(seasons, int) and seasons > 0:

        parts.append(f'{seasons} season' if seasons == 1 else f'{seasons} seasons')

    if isinstance(episodes, int) and episodes > 0:

        parts.append(f'{episodes} episode' if episodes == 1 else f'{episodes} episodes')

    return '  -  '.join(parts)

# ------------------------------------------------------------------------------------------------ #

def pick_trailer_key(videos_data, orig_lang):

    yt = [v for v in (videos_data or {}).get('results', []) if v.get('site') == 'YouTube' and v.get('key')]

    if not yt:

        return ''

    def rank(v):

        v_type = v.get('type')

        type_score = 0 if v_type == 'Trailer' else (1 if v_type == 'Teaser' else 2)

        off_score = 0 if v.get('official') else 1

        lang_score = 0 if v.get('iso_639_1') == 'en' else (1 if v.get('iso_639_1') == orig_lang else 2)

        return (type_score, off_score, lang_score)

    yt.sort(key = rank)

    return yt[0]['key']

# ------------------------------------------------------------------------------------------------ #

def get_imdb_rating(imdb_id, media_type = 'movie', bypass_cache = False):

    if not imdb_id:

        return ''

    cache_key = ('rating', imdb_id, media_type)

    cached = None if bypass_cache else cache_get(cache_key)

    if cached is not None:

        return cached

    rating = ''

    if omdb_api_key:

        try:

            r = httpx.get('https://www.omdbapi.com/', params = {'i' : imdb_id, 'apikey' : omdb_api_key}, timeout = 8)

            if r.status_code == 200:

                val = str(r.json().get('imdbRating') or '').strip()

                if val and val != 'N/A':

                    rating = val

        except httpx.HTTPError:

            pass

    if not rating:

        cinemeta_type = 'series' if media_type == 'tv' else 'movie'

        try:

            r = httpx.get(f'https://v3-cinemeta.strem.io/meta/{cinemeta_type}/{imdb_id}.json', params = {}, timeout = 8, follow_redirects = True)

            if r.status_code == 200:

                rating = str((r.json().get('meta') or {}).get('imdbRating') or '').strip()

        except httpx.HTTPError:

            pass

    cache_set(cache_key, rating, ttl = cache_ttl if rating else 120)

    return rating

# ------------------------------------------------------------------------------------------------ #

@app.get('/api/v1/tmdb/details')
def get_api_v1_tmdb_details_json_route():

    limited = rate_limit_response('tmdb_details', prefer_user = True)

    if limited:

        return limited

    if not get_current_user():

        return HTTPResponse(body = {'status' : 'error', 'message' : 'Unauthorized'}, status = 401)

    media_type = request.query.get('media_type', '')
    item_id = request.query.get('id', '')
    imdb_url = request.query.get('imdb_url', '')
    req_title = request.query.get('title', '').strip()
    req_year = request.query.get('year', '').strip()
    bypass_cache = request.query.get('refresh', '') == '1'

    if imdb_url and not item_id:

        match = re.search(r'(tt\d+)', imdb_url)

        if not match:

            return HTTPResponse(body = {'status' : 'error', 'message' : 'Invalid IMDb URL'}, status = 400)

        find_data, err = tmdb_get(f'/find/{match.group(1)}', {'external_source' : 'imdb_id'}, bypass_cache = bypass_cache)

        if err:

            return HTTPResponse(body = {'status' : 'error', 'message' : err}, status = 400)

        preferred = 'tv' if media_type in ('tv', 'series') else 'movie'
        hits = find_data.get(f'{preferred}_results', [])

        if not hits:

            preferred = 'movie' if preferred == 'tv' else 'tv'
            hits = find_data.get(f'{preferred}_results', [])

        if not hits:

            return HTTPResponse(body = {'status' : 'error', 'message' : 'Title not found on TMDB'}, status = 404)

        media_type = preferred
        item_id = str(hits[0].get('id', ''))

    elif req_title and not item_id:

        if media_type in ('movie', 'tv', 'series'):

            preferred = 'tv' if media_type in ('tv', 'series') else 'movie'

            params = {'query' : req_title, 'language' : 'en-US'}

            if req_year.isdigit():

                params['first_air_date_year' if preferred == 'tv' else 'year'] = req_year

            search_data, err = tmdb_get(f'/search/{preferred}', params, bypass_cache = bypass_cache)

            if err:

                return HTTPResponse(body = {'status' : 'error', 'message' : err}, status = 400)

            hits = search_data.get('results', [])

            if not hits:

                return HTTPResponse(body = {'status' : 'error', 'message' : 'Title not found on TMDB'}, status = 404)

            media_type = preferred
            item_id = str(hits[0].get('id', ''))

        else:

            search_data, err = tmdb_get('/search/multi', {'query' : req_title, 'language' : 'en-US'}, bypass_cache = bypass_cache)

            if err:

                return HTTPResponse(body = {'status' : 'error', 'message' : err}, status = 400)

            hits = [x for x in search_data.get('results', []) if x.get('media_type') in ('movie', 'tv')]

            if req_year.isdigit():

                year_hits = [x for x in hits if (x.get('release_date') or x.get('first_air_date') or '')[:4] == req_year]

                if year_hits:

                    hits = year_hits

            if not hits:

                return HTTPResponse(body = {'status' : 'error', 'message' : 'Title not found on TMDB'}, status = 404)

            media_type = hits[0].get('media_type', '')
            item_id = str(hits[0].get('id', ''))

    if media_type not in ('movie', 'tv') or not item_id.isdigit():

        return HTTPResponse(body = {'status' : 'error', 'message' : 'Invalid parameters'}, status = 400)

    data, err = tmdb_get(f'/{media_type}/{item_id}', {'append_to_response' : 'external_ids,images,videos'}, bypass_cache = bypass_cache)

    if err:

        return HTTPResponse(body = {'status' : 'error', 'message' : err}, status = 400)

    orig_lang = data.get('original_language') or 'en'

    title = data.get('title') or data.get('name') or data.get('original_title') or data.get('original_name') or ''

    year = (data.get('release_date') or data.get('first_air_date') or '')[:4]

    if media_type == 'movie':

        runtime = format_runtime(data.get('runtime'))

    else:

        runtime = format_series_info(data.get('number_of_seasons'), data.get('number_of_episodes'))

    posters = extract_original_posters(data.get('images'), orig_lang, limit = 18, fallback_path = data.get('poster_path') or '')

    imdb_id = (data.get('external_ids') or {}).get('imdb_id') or ''

    rating = get_imdb_rating(imdb_id, media_type, bypass_cache = bypass_cache)

    trailer = format_youtube_url(pick_trailer_key(data.get('videos'), orig_lang))

    return HTTPResponse(body = {
        'title' : title,
        'year' : year,
        'rate' : rating,
        'time' : runtime,
        'imdb_url' : f'https://www.imdb.com/title/{imdb_id}' if imdb_id else '',
        'youtube_url' : trailer,
        'posters' : posters,
    }, status = 200)

# ------------------------------------------------------------------------------------------------ #

@app.get('/api/v1/status')
def get_api_v1_status_json_route():

    limited = rate_limit_response('page')

    if limited:

        return limited

    return HTTPResponse(body = {'status' : 'success', 'status_code' : 200}, status = 200)

# ------------------------------------------------------------------------------------------------ #

def extract_youtube_id(value):

    text = str(value or '').strip()

    if not text:

        return ''

    if re.fullmatch(r'[A-Za-z0-9_-]{6,20}', text):

        return text

    match = re.search(r'(?:[?&]v=|youtu\.be/|youtube(?:-nocookie)?\.com/(?:embed|shorts)/)([A-Za-z0-9_-]{6,20})', text)

    return match.group(1) if match else ''

# ------------------------------------------------------------------------------------------------ #

def format_youtube_url(yt_id):

    return f'https://www.youtube.com/watch?v={yt_id}' if yt_id else ''

# ------------------------------------------------------------------------------------------------ #

def extract_imdb_id(imdb_url):

    match = re.search(r'(tt\d+)', imdb_url or '')

    return match.group(1) if match else ''

# ------------------------------------------------------------------------------------------------ #

@app.get('/<username:re:[a-z0-9]+>')
def get_user_html_route(username):

    limited = rate_limit_response('page', as_json = False)

    if limited:

        return limited

    if not is_valid_username(username):

        return HTTPResponse(body = 'User not found', status = 404)

    current_user = get_current_user()

    with db_lock:

        all_databases = load_all_databases()

    database = all_databases.get(username, [])

    db_version = get_database_version(database)

    can_edit = current_user == username

    if current_user and not can_edit:

        viewer_items = all_databases.get(current_user, [])

        viewer_imdbs = {extract_imdb_id(x.get('imdb_url')) for x in viewer_items if extract_imdb_id(x.get('imdb_url'))}

        viewer_titles = {(str(x.get('title', '')).strip().lower(), str(x.get('year', '')).strip()) for x in viewer_items if str(x.get('title', '')).strip()}

        database = [
            {
                **item,
                'common' : (extract_imdb_id(item.get('imdb_url')) in viewer_imdbs) or ((str(item.get('title', '')).strip().lower(), str(item.get('year', '')).strip()) in viewer_titles),
            }
            for item in database
        ]

    return HTTPResponse(body = template('frontend/user.html', database = database, page_user = username, all_users = sorted(users), current_user = current_user, can_edit = can_edit, db_version = db_version), status = 200)

# ------------------------------------------------------------------------------------------------ #

if __name__ == '__main__':

    if is_production:

        app.run(host = '0.0.0.0', port = int(os.environ.get('PORT', 7860)), server = 'waitress', threads = 1, reloader = False, debug = False)

    else:

        app.run(host = '127.0.0.1', port = 7860, server = 'waitress', threads = 1, reloader = True, debug = True)

# ------------------------------------------------------------------------------------------------ #
