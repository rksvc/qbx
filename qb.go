package main

import (
	"encoding/json"
	"io"
	"log"
	"net/http"
	"net/http/cookiejar"
	"net/url"
	"time"

	"github.com/Masterminds/semver"
)

var client *http.Client

func init() {
	jar, err := cookiejar.New(nil)
	if err != nil {
		log.Fatal(err)
	}
	client = &http.Client{Jar: jar}
}

func ok(resp *http.Response) bool {
	if resp.StatusCode < 400 {
		return true
	}
	log.Printf("%s %s: %s", resp.Request.Method, resp.Request.URL, resp.Status)
	return false
}

func login() bool {
	resp, err := client.PostForm(addr+"/api/v2/auth/login", url.Values{
		"username": {username},
		"password": {password},
	})
	if err != nil {
		log.Print(err)
		return false
	}
	defer resp.Body.Close()
	return ok(resp)
}

func checkAPIVersion() (bool, int) {
	resetAPIVer := func() {
		mu.Lock()
		qb.version = ""
		qb.supported = false
		qb.runningTime = time.Time{}
		mu.Unlock()
	}

	resp, err := client.Get(addr + "/api/v2/app/webapiVersion")
	if err != nil {
		log.Print(err)
		resetAPIVer()
		return false, 0
	}
	defer resp.Body.Close()
	if !ok(resp) {
		resetAPIVer()
		return false, resp.StatusCode
	}

	b, err := io.ReadAll(resp.Body)
	if err != nil {
		log.Print(err)
		resetAPIVer()
		return false, http.StatusOK
	}

	mu.Lock()
	defer mu.Unlock()
	qb.version = string(b)
	ver, err := semver.NewVersion(qb.version)
	if err != nil {
		log.Print(err)
		qb.supported = false
		qb.runningTime = time.Time{}
		return false, http.StatusOK
	}

	prevSupported := qb.supported
	qb.supported = !ver.LessThan(semver.MustParse("2.3"))
	if qb.supported {
		if !prevSupported {
			qb.runningTime = time.Now()
		}
		return true, http.StatusOK
	} else {
		log.Print("qBittorrent API >= v2.3 required")
		qb.runningTime = time.Time{}
		return false, http.StatusOK
	}
}

func clearBannedIPs() {
	resp, err := client.PostForm(addr+"/api/v2/app/setPreferences", url.Values{
		"json": {`{"banned_IPs":""}`},
	})
	if err != nil {
		log.Print(err)
		return
	}
	defer resp.Body.Close()
	ok(resp)
}

func fetch(url string, value any) bool {
	resp, err := client.Get(url)
	if err != nil {
		log.Print(err)
		return false
	}
	defer resp.Body.Close()
	if !ok(resp) {
		return false
	}

	err = json.NewDecoder(resp.Body).Decode(value)
	if err != nil {
		log.Print(err)
		return false
	}
	return true
}

func banPeers(peers string) {
	resp, err := client.PostForm(addr+"/api/v2/transfer/banPeers", url.Values{
		"peers": {peers},
	})
	if err != nil {
		log.Print(err)
		return
	}
	defer resp.Body.Close()
	ok(resp)
}
