<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Mart API Tester</title>
    <style>
        body { font-family: system-ui, sans-serif; max-width: 900px; margin: 24px auto; padding: 0 16px; color: #222; }
        h1 { font-size: 22px; }
        fieldset { margin-bottom: 16px; border: 1px solid #ccc; border-radius: 8px; padding: 12px 16px; }
        legend { font-weight: 600; padding: 0 6px; }
        input, select { padding: 6px 8px; margin: 3px 4px 3px 0; border: 1px solid #bbb; border-radius: 4px; }
        button { padding: 6px 12px; margin: 3px 4px 3px 0; border: 0; border-radius: 4px; background: #2563eb; color: #fff; cursor: pointer; }
        button.danger { background: #dc2626; }
        button.gray { background: #6b7280; }
        #status { font-weight: 600; margin: 8px 0 4px; }
        .ok { color: #16a34a; } .bad { color: #dc2626; }
        pre { background: #111827; color: #e5e7eb; padding: 12px; border-radius: 8px; overflow: auto; max-height: 380px; }
        #who { font-size: 14px; color: #555; }
    </style>
</head>
<body>
    <h1>Mart API Tester</h1>
    <p id="who">Not logged in</p>

    <fieldset>
        <legend>1. Login</legend>
        <input id="email" placeholder="email" value="admin@mart.com">
        <input id="password" type="password" placeholder="password" value="password123">
        <button onclick="login()">Login</button>
        <button class="gray" onclick="callApi('GET', '/api/me')">Who am I</button>
        <button class="danger" onclick="logout()">Logout</button>
        <button class="gray" onclick="callApi('GET', '/api/users', null, false)">List users (no token)</button>
    </fieldset>

    <fieldset>
        <legend>2. Users (admin only)</legend>
        <button onclick="callApi('GET', '/api/users')">List users</button>
        <input id="showId" type="number" placeholder="user id" style="width:90px">
        <button onclick="callApi('GET', '/api/users/' + val('showId'))">Show</button>
    </fieldset>

    <fieldset>
        <legend>3. Create user</legend>
        <input id="cName" placeholder="name">
        <input id="cEmail" placeholder="email">
        <input id="cPassword" placeholder="password" value="password123">
        <select id="cRole">
            <option value="">(no role, default cashier)</option>
            <option value="cashier">cashier</option>
            <option value="admin">admin</option>
            <option value="boss">boss (invalid)</option>
        </select>
        <button onclick="createUser()">Create</button>
    </fieldset>

    <fieldset>
        <legend>4. Update / Delete user</legend>
        <input id="uId" type="number" placeholder="user id" style="width:90px">
        <input id="uName" placeholder="new name">
        <select id="uRole">
            <option value="">(keep role)</option>
            <option value="cashier">cashier</option>
            <option value="admin">admin</option>
        </select>
        <button onclick="updateUser()">Update</button>
        <button class="danger" onclick="callApi('DELETE', '/api/users/' + val('uId'))">Delete</button>
    </fieldset>

    <div id="status"></div>
    <pre id="output">Response will appear here.</pre>

    <script>
        let token = sessionStorage.getItem('token');

        const val = id => document.getElementById(id).value.trim();

        function setWho(text) { document.getElementById('who').textContent = text; }
        if (token) setWho('Token loaded from this browser session');

        async function callApi(method, url, body = null, useToken = true) {
            const headers = { 'Accept': 'application/json' };
            if (body) headers['Content-Type'] = 'application/json';
            if (useToken && token) headers['Authorization'] = 'Bearer ' + token;

            const status = document.getElementById('status');
            const output = document.getElementById('output');

            try {
                const res = await fetch(url, {
                    method,
                    headers,
                    body: body ? JSON.stringify(body) : null,
                });
                const text = await res.text();
                let data;
                try { data = JSON.parse(text); } catch { data = text; }

                status.textContent = method + ' ' + url + ' -> ' + res.status + ' ' + res.statusText;
                status.className = res.ok ? 'ok' : 'bad';
                output.textContent = typeof data === 'string' ? data : JSON.stringify(data, null, 2);
                return { res, data };
            } catch (err) {
                status.textContent = 'Network error';
                status.className = 'bad';
                output.textContent = String(err);
            }
        }

        async function login() {
            const result = await callApi('POST', '/api/login', {
                email: val('email'),
                password: val('password'),
            }, false);

            if (result && result.res.ok && result.data.token) {
                token = result.data.token;
                sessionStorage.setItem('token', token);
                setWho('Logged in as ' + result.data.user.email + ' (' + result.data.user.role + ')');
            }
        }

        async function logout() {
            const result = await callApi('POST', '/api/logout');
            if (result && result.res.ok) {
                token = null;
                sessionStorage.removeItem('token');
                setWho('Not logged in');
            }
        }

        function createUser() {
            const body = { name: val('cName'), email: val('cEmail'), password: val('cPassword') };
            if (val('cRole')) body.role = val('cRole');
            callApi('POST', '/api/users', body);
        }

        function updateUser() {
            const body = {};
            if (val('uName')) body.name = val('uName');
            if (val('uRole')) body.role = val('uRole');
            callApi('PUT', '/api/users/' + val('uId'), body);
        }
    </script>
</body>
</html>