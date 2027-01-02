package io.github.faemayhem.rokulink;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.*;
import android.widget.*;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Two web views: the Roku Link page, and a mini browser that notices streams and hands them to the Roku. */
public class MainActivity extends Activity {
    static final String HOME = "https://faemayhem.github.io/roku-link/";
    static final Pattern MEDIA = Pattern.compile("\\.(m3u8|mpd|mp4|m4v|mov|mp3|aac|m4a)$", Pattern.CASE_INSENSITIVE);
    static final Pattern YT = Pattern.compile("youtube(?:-nocookie)?\\.com/(?:embed/|watch\\?(?:.*&)?v=|shorts/|live/)([\\w-]{11})");

    static class Found { String url, format, referer, title; long at; }

    WebView hub, web;
    LinearLayout browser;
    EditText address;
    Button play;
    String channel = "", ua = "", shared = "";
    boolean hubReady = false;
    volatile String pageUrl = "", pageTitle = "";
    final List<Found> found = new ArrayList<>();
    final ExecutorService net = Executors.newFixedThreadPool(4);

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(20, 18, 22));
        hub = view(); web = view();
        root.addView(hub, full());
        root.addView(makeBrowser(), full());
        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, in) -> {
            if (android.os.Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            }
            v.setPadding(in.getSystemWindowInsetLeft(), in.getSystemWindowInsetTop(), in.getSystemWindowInsetRight(), in.getSystemWindowInsetBottom());
            return in.consumeSystemWindowInsets();
        });
        ua = web.getSettings().getUserAgentString();

        // the bridge exists only in the hub view, and the hub view only ever shows our own page
        hub.addJavascriptInterface(new Bridge(), "RokuApp");
        hub.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (ours(r.getUrl())) return false;
                if (isWeb(r.getUrl())) browse(r.getUrl().toString());
                return true;
            }
            @Override public void onPageFinished(WebView v, String u) { hubReady = ours(Uri.parse(u)); deliver(); }
            @Override public void onPageStarted(WebView v, String u, android.graphics.Bitmap i) { hubReady = false; }
            @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadData("<body style='background:#141216;color:#eee;font:18px sans-serif;padding:40px'>Roku Link needs the internet to start.<br><br><a style='color:#c9b7e8' href='" + HOME + "'>Try again</a>", "text/html", "utf-8");
            }
        });
        hub.setWebChromeClient(new WebChromeClient());   // gives the page its confirm and prompt boxes

        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return !isWeb(r.getUrl()); }   // no jumping out to other apps
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { notice(r.getUrl().toString(), r.getRequestHeaders()); return null; }
            @Override public void onPageStarted(WebView v, String u, android.graphics.Bitmap i) { pageUrl = u; pageTitle = ""; synchronized (found) { found.clear(); } refresh(); address.setText(u); notice(u, null); }
            @Override public void doUpdateVisitedHistory(WebView v, String u, boolean again) { pageUrl = u; if (!address.hasFocus()) address.setText(u); notice(u, null); }
        });
        web.setWebChromeClient(new WebChromeClient() { @Override public void onReceivedTitle(WebView v, String t) { pageTitle = t; } });
        ServiceWorkerController.getInstance().setServiceWorkerClient(new ServiceWorkerClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebResourceRequest r) { notice(r.getUrl().toString(), r.getRequestHeaders()); return null; }
        });
        if (b == null) take(getIntent());
        hub.loadUrl(HOME);
    }

    // ---- things shared to us from other apps: a lists link, or any web page ----
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); take(i); deliver(); }
    void take(Intent i) { if (i != null && Intent.ACTION_SEND.equals(i.getAction()) && i.getStringExtra(Intent.EXTRA_TEXT) != null) shared = i.getStringExtra(Intent.EXTRA_TEXT); }
    void deliver() {
        if (!hubReady || shared.isEmpty()) return;
        String t = shared; shared = "";
        if (t.contains("#lists=")) { if (browser.getVisibility() == View.VISIBLE) closeBrowser(); js("takeLists(" + JSONObject.quote(t) + ")"); return; }   // the page asks before adding
        Matcher m = Pattern.compile("https?://\\S+").matcher(t);
        if (m.find()) js("openSite(" + JSONObject.quote(m.group()) + ")"); else toast("There's no link in that.");
    }

    FrameLayout.LayoutParams full() { return new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT); }
    int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }
    static boolean isWeb(Uri u) { return "https".equals(u.getScheme()) || "http".equals(u.getScheme()); }
    static boolean ours(Uri u) { return "https".equals(u.getScheme()) && "faemayhem.github.io".equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith("/roku-link"); }

    WebView view() {
        WebView w = new WebView(this);
        w.setBackgroundColor(Color.rgb(20, 18, 22));
        WebSettings s = w.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false); s.setAllowContentAccess(false);
        s.setUseWideViewPort(true); s.setLoadWithOverviewMode(true);
        s.setBuiltInZoomControls(true); s.setDisplayZoomControls(false);
        return w;
    }

    Button button(String t, String label, View.OnClickListener c) {
        Button b = new Button(this); b.setText(t); b.setAllCaps(false); b.setContentDescription(label); b.setOnClickListener(c);
        b.setMinWidth(0); b.setMinimumWidth(dp(48)); return b;
    }

    View makeBrowser() {
        browser = new LinearLayout(this); browser.setOrientation(LinearLayout.VERTICAL); browser.setBackgroundColor(Color.rgb(20, 18, 22)); browser.setVisibility(View.GONE);
        LinearLayout top = new LinearLayout(this); top.setGravity(Gravity.CENTER_VERTICAL);
        address = new EditText(this); address.setSingleLine(); address.setTextSize(14); address.setSelectAllOnFocus(true); address.setHint("Address or search");
        address.setInputType(EditorInfo.TYPE_CLASS_TEXT | EditorInfo.TYPE_TEXT_VARIATION_URI); address.setImeOptions(EditorInfo.IME_ACTION_GO);
        address.setOnEditorActionListener((v, a, e) -> {
            String t = address.getText().toString().trim();
            if (!t.isEmpty()) web.loadUrl(t.matches("(?i)https?://.*") ? t : t.matches("\\S+\\.\\S+") ? "https://" + t : "https://duckduckgo.com/?q=" + Uri.encode(t));
            address.clearFocus(); ((InputMethodManager) getSystemService(INPUT_METHOD_SERVICE)).hideSoftInputFromWindow(address.getWindowToken(), 0); return true;
        });
        top.addView(button("✕", "Close the browser", v -> closeBrowser()));
        top.addView(button("‹", "Back", v -> { if (web.canGoBack()) web.goBack(); }));
        top.addView(address, new LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1));
        top.addView(button("↻", "Reload", v -> web.reload()));
        browser.addView(top);
        browser.addView(web, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1));
        play = button("", "Play on TV", v -> choose());
        play.setTextSize(16); play.setPadding(dp(12), dp(14), dp(12), dp(14));
        browser.addView(play, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        refresh();
        return browser;
    }

    void browse(String u) { browser.setVisibility(View.VISIBLE); web.onResume(); web.loadUrl(u); }

    /** leaving the browser really stops it: no page left running behind the hub */
    void closeBrowser() { browser.setVisibility(View.GONE); web.loadUrl("about:blank"); web.clearHistory(); web.onPause(); }

    @Override public void onBackPressed() {
        if (browser.getVisibility() == View.VISIBLE) { if (web.canGoBack()) web.goBack(); else closeBrowser(); }
        else if (hub.canGoBack()) hub.goBack();
        else moveTaskToBack(true);
    }
    @Override protected void onPause() { super.onPause(); hub.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); hub.onResume(); if (browser.getVisibility() == View.VISIBLE) web.onResume(); }
    @Override protected void onDestroy() { net.shutdownNow(); hub.destroy(); web.destroy(); super.onDestroy(); }

    // ---- noticing streams ----
    static String folder(String u) { int q = u.indexOf('?'); if (q >= 0) u = u.substring(0, q); return u.substring(0, u.lastIndexOf('/') + 1); }

    void notice(String url, java.util.Map<String, String> headers) {
        if (!url.startsWith("http")) return;
        Found f = new Found(); f.at = System.currentTimeMillis();
        Matcher y = YT.matcher(url);
        if (y.find()) { f.url = "https://www.youtube.com/watch?v=" + y.group(1); f.format = "youtube"; }
        else {
            String path; try { path = Uri.parse(url).getPath(); } catch (Exception e) { return; }
            Matcher m = path == null ? null : MEDIA.matcher(path);
            if (m == null || !m.find()) return;
            String x = m.group(1).toLowerCase();
            f.url = url; f.format = x.equals("m3u8") ? "hls" : x.equals("mpd") ? "dash" : x.equals("mp3") ? "mp3" : x.equals("aac") ? "aac" : "mp4";
        }
        String ref = headers == null ? null : headers.get("Referer");
        f.referer = ref != null ? ref : pageUrl; f.title = pageTitle;
        synchronized (found) {
            for (Found o : found) if (o.url.equals(f.url)) {
                if (f.at - o.at > 20000) { found.remove(o); found.add(0, f); } else o.at = f.at;   // came back to it: top of the list
                refresh(); return;
            }
            // a master playlist is followed at once by its own quality levels; those aren't separate streams
            if (f.format.equals("hls")) for (Found o : found) if (o.format.equals("hls") && (f.at - o.at < 6000 || found.indexOf(o) == 0) && folder(f.url).startsWith(folder(o.url))) return;
            found.add(0, f); while (found.size() > 12) found.remove(found.size() - 1);
        }
        refresh();
    }

    void refresh() {
        runOnUiThread(() -> {
            int n; synchronized (found) { n = found.size(); }
            play.setEnabled(n > 0);
            play.setText(n == 0 ? "Start a video here, then play it on the TV" : n == 1 ? "▶  Play on TV" : "▶  Play on TV  (" + n + " found)");
            play.setTextColor(n == 0 ? Color.GRAY : Color.rgb(27, 18, 8));
            play.setBackgroundColor(n == 0 ? Color.rgb(31, 26, 38) : Color.rgb(224, 165, 66));
        });
    }

    void choose() {
        List<Found> l; synchronized (found) { l = new ArrayList<>(found); }
        if (l.isEmpty()) return;
        if (l.size() == 1) { send(l.get(0)); return; }
        String[] names = new String[l.size()];
        for (int i = 0; i < names.length; i++) { Uri u = Uri.parse(l.get(i).url); names[i] = (i == 0 ? "Newest:  " : "") + l.get(i).format.toUpperCase() + "  ·  " + u.getHost() + "  ·  " + (u.getLastPathSegment() == null ? "" : u.getLastPathSegment()); }
        new AlertDialog.Builder(this).setTitle("Which one?").setItems(names, (d, i) -> send(l.get(i))).setNegativeButton("Cancel", null).show();
    }

    static String enc(String s) { try { return URLEncoder.encode(s == null ? "" : s, "UTF-8").replace("+", "%20"); } catch (Exception e) { return ""; } }

    void send(Found f) {
        if (channel.isEmpty() || channel.equals("http://:8765")) { toast("Set your Roku's address in Setup first."); return; }
        String name = f.title == null || f.title.isEmpty() ? Uri.parse(f.url).getHost() : f.title;
        web.evaluateJavascript("document.querySelectorAll('video,audio').forEach(function(v){v.pause()})", null);
        toast("Sending to the TV…");
        net.execute(() -> {
            try {
                if (f.format.equals("youtube")) { http("POST", channel.replace(":8765", ":8060") + "/launch/837?contentID=" + f.url.substring(f.url.length() - 11) + "&mediaType=video"); return; }
                try { http("GET", channel + "/ping"); } catch (Exception e) { http("POST", channel.replace(":8765", ":8060") + "/launch/dev"); Thread.sleep(3500); }
                http("GET", channel + "/play?u=" + enc(f.url) + "&f=" + f.format + "&n=" + enc(name) + "&ref=" + enc(f.referer) + "&ua=" + enc(ua));
            } catch (Exception e) { toast("Couldn't reach the Roku. Same Wi-Fi?"); }
        });
    }
    void toast(String t) { runOnUiThread(() -> Toast.makeText(this, t, Toast.LENGTH_SHORT).show()); }

    // ---- talking to the Roku ----
    /** only home-network addresses, and only the Roku's two ports */
    static URL check(String u) throws Exception {
        URL x = new URL(u);
        if (!x.getProtocol().equals("http") || (x.getPort() != 8060 && x.getPort() != 8765) || !x.getHost().matches("\\d{1,3}(\\.\\d{1,3}){3}") || !InetAddress.getByName(x.getHost()).isSiteLocalAddress()) throw new Exception("not a Roku address");
        return x;
    }
    static String http(String method, String u) throws Exception {
        HttpURLConnection c = (HttpURLConnection) check(u).openConnection();
        c.setConnectTimeout(4000); c.setReadTimeout(8000); c.setInstanceFollowRedirects(false); c.setRequestMethod(method);
        if (method.equals("POST")) { c.setDoOutput(true); c.setFixedLengthStreamingMode(0); c.getOutputStream().close(); }
        try {
            int code = c.getResponseCode(); if (code >= 400) throw new Exception("HTTP " + code);
            ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[4096]; int n;
            try (InputStream i = c.getInputStream()) { while ((n = i.read(b)) > 0 && o.size() < 500000) o.write(b, 0, n); }
            return new String(o.toByteArray(), StandardCharsets.UTF_8);
        } finally { c.disconnect(); }
    }
    void js(String code) { runOnUiThread(() -> hub.evaluateJavascript(code, null)); }

    class Bridge {
        @JavascriptInterface public void request(String method, String url, int id) {
            net.execute(() -> {
                boolean ok = true; String body;
                try { body = http("POST".equals(method) ? "POST" : "GET", url); } catch (Exception e) { ok = false; body = String.valueOf(e.getMessage()); }
                js("rokuAnswer(" + id + "," + ok + "," + JSONObject.quote(body) + ")");
            });
        }
        @JavascriptInterface public void browse(String url, String chan) { if (isWeb(Uri.parse(url))) runOnUiThread(() -> { channel = chan; MainActivity.this.browse(url); }); }
        @JavascriptInterface public void share(String text) { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), "Share my lists")); }
        /** what was last copied, read only when Paste is tapped */
        @JavascriptInterface public String clip() {
            try { android.content.ClipData c = ((android.content.ClipboardManager) getSystemService(CLIPBOARD_SERVICE)).getPrimaryClip(); return c == null || c.getItemCount() == 0 ? "" : String.valueOf(c.getItemAt(0).coerceToText(MainActivity.this)); } catch (Exception e) { return ""; }
        }
        /** asks the Wi-Fi "any Rokus here?" and returns the first that answers */
        @JavascriptInterface public void find() {
            net.execute(() -> {
                String ip = "";
                try (DatagramSocket s = new DatagramSocket()) {
                    byte[] q = "M-SEARCH * HTTP/1.1\r\nHost: 239.255.255.250:1900\r\nMan: \"ssdp:discover\"\r\nST: roku:ecp\r\nMX: 2\r\n\r\n".getBytes(StandardCharsets.US_ASCII);
                    s.setSoTimeout(1500);
                    for (int t = 0; t < 3 && ip.isEmpty(); t++) {
                        s.send(new DatagramPacket(q, q.length, InetAddress.getByName("239.255.255.250"), 1900));
                        DatagramPacket p = new DatagramPacket(new byte[2048], 2048);
                        try { s.receive(p); if (new String(p.getData(), 0, p.getLength(), StandardCharsets.US_ASCII).toLowerCase().contains("roku")) ip = p.getAddress().getHostAddress(); } catch (SocketTimeoutException e) { /* ask again */ }
                    }
                } catch (Exception e) { /* nothing found */ }
                js("rokuFound(" + JSONObject.quote(ip) + ")");
            });
        }
    }
}
