const needle = require('needle');
const fs = require('fs');
var md5 = require('md5');
hashCode = md5;
/*
 hashCode = function (str) {
 if (Array.prototype.reduce) {
 return str.split("").reduce(function (a, b) {
 a = ((a << 5) - a) + b.charCodeAt(0);
 return a & a
 }, 0);
 }
 var hash = 0;
 if (str.length === 0)
 return hash;
 for (var i = 0; i < str.length; i++) {
 var character = str.charCodeAt(i);
 hash = ((hash << 5) - hash) + character;
 hash = hash & hash; // Convert to 32bit integer
 }
 return hash;
 };*/

objToStr = function (obj) {
    var res = "";
    for (key in obj) {
        res += ",";
        res += key + "=" + obj[key];
    }
    return res;
};




var getHttpContent = function (url, params, headers, handler, cacheDir, cacheTtlHours) {
    if (!cacheDir) {
        cacheDir = "/tmp/http";
    }

    if (!cacheTtlHours) {
        cacheTtlHours = -1;
    }

    var toHash = url + "_" + objToStr(params) + objToStr(headers);
    var hash = hashCode(toHash);
    console.log("URL: ", url);
    console.log(hash + " " + toHash);



    var path = cacheDir + "/" + hash + ".json";
    if (fs.existsSync(path)) {
        var hours = 0;
        try {
            const stats = fs.statSync(path);
            hours = ((new Date()).getTime() - stats.mtime) / (60 * 60 * 1000);
            console.log("FILE STATS", "HOURS: " + hours + " TTL: " + cacheTtlHours);
        } catch (err) {
            console.log(err);
        }
        if ((cacheTtlHours > 0) && (hours >= cacheTtlHours)) {
            console.log("TTL elapsed invalidating " + path);
        } else {
            fs.readFile(path, {}, (err, data) => {
                console.log("File red from cache " + path);
                var json = JSON.parse(data);
                console.log("HX");
                handler(json);
            });
            return;
        }
    } else {
        console.log("Not in cache " + path);
    }

    var opts = {
        headers: headers
    }



    needle('get', url, params, opts)
        .then(res => {
            console.log("res.body", res.body);
            if ((res.body) && (!(res.body.error))) {
                fs.writeFile(path, JSON.stringify(res.body), {}, () => {
                    console.log("File saved to cache " + path)
                });
            }
            handler(res.body);
        })
        .catch(err => {
            handler(err, true);
            console.error(err);
        });
};


async function getHttpContentSync(url, params, headers) {
    var opts = {
        headers: headers
    };



    let resp = await needle('get', url, params, opts);
    return resp;

}
;


module.exports = {
    getHttpContent: getHttpContent,
    getHttpContentSync: getHttpContentSync
};

