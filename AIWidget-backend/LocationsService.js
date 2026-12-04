const locationTypes =
{
    city: "_city",
    nature: "_nature",
    railstation: "_railstation",
    peak: "_peak",
    unesco: "_unesco",
    beach: "_beach",
    museum: "_museum",
    castlepalace: "_castlepalace",
    skiresort: "_skiresort"
}


function LocationService() {
    const { Pool } = require('pg')
    const pgEscape = require('pg-escape');
    const pool = new Pool({
        user: 'postgres',
        host: '127.0.0.1',
        database: 'wikigeo',
        password: '',
        port: 5555,
    })
    const HttpClientModule = require('./HttpClient');
    const getHttpContent = HttpClientModule.getHttpContent;



    /*
     _nature                      | boolean                     |           | not null | false
     _city                        | boolean                     |           | not null | false
     _modernarch                  | boolean                     |           | not null | false
     _histarch                    | boolean                     |           | not null | false
     _sacral                      | boolean                     |           | not null | false
     _ancient                     | boolean                     |           | not null | false
     _visitingpoint               | boolean                     |           | not null | false
     _transport                   | boolean                     |           | not null | false
     _scenic                      | boolean                     |           | not null | false
     _entertainment               | boolean                     |           | not null | false
     _beach                       | boolean                     |           | not null | false
     _skiing                      | boolean                     |           | not null | false
     _humancat                    | boolean                     |           | not null | false
     _museum                      | boolean                     |           |          | false
     _attractioncount             | integer                     |           |          |
     _attractionscount            | integer                     |           |          |
     _unesco                      | boolean                     |           |          |
     _skiarea                     | boolean                     |           |          |
     _usnationalpark              | boolean                     |           | not null | false
     _themepark                   | boolean                     |           |          | false
     _zoo                         | boolean                     |           |          | false
     _castlepalace                | boolean                     |           |          | false
     _skiresort                   | boolean                     |           |          |
     _peak                        | boolean                     |           |          | false
     _natnlpark                   | boolean                     |           |          | false
     _statepark                   | boolean                     |           |          | false
     _heritagerailway             | boolean                     |           | not null | false
     _railstation                 | boolean                     |           |          | false
     */


    // Construct a schema, using GraphQL schema language


    // This class implements the RandomDie GraphQL type
    class Place {
        constructor() {

        }

        fromJSON(json) {
            //    console.log("JSON", json);
            this.name = json.name;
            this.lat = json.lat;
            this.lng = json.lng;
            this.abstract = json.abstract;
            this.distance = json.distance;
        }

        fromJSONInternalQuery(json) {
            //    console.log("JSON", json);
            this.id = json.id;
            this.name = json.name;
            this.lng = json.lng;
            this.lat = json.lat;
            this.country = json.country;
            this.abstract = null;
            this.distance = json.distance;
            this.categories = json.categories;
            if (!this.categories) {
                this.categories = [];
            }
        }
    }

    function getPlacesServlet({ name, categories, lat, lng, maxDistMeters, order, limit, country }) {
        return new Promise((resolve, reject) => {

            let payload = {
                name: name ? name : "",
                secret: "FAURMAX",
                lat: lat,
                lng: lng,
                maxDistMeters: maxDistMeters,
                categories: categories
            }
            if (country) {
                payload.country = country;
            }
            params = { payload: JSON.stringify(payload) };
            console.log("CALL PARAMS", params);
            process.env["NODE_TLS_REJECT_UNAUTHORIZED"] = 0;
            getHttpContent("https://travegeo.com/search", params, {}, (data) => {
                let results = data.results;
                let places = [];
                for (let i = 0; i < results.length; i++) {
                    let result = results[i];
                    let place = new Place();
                    place.fromJSONInternalQuery(result);
                    places.push(place);
                }
                console.log(places);
                resolve(places);
            });
        });

    };


    function getPlacesSql({ name, categories, lat, lng, maxDistMeters, order, limit }) {
        let colPart = " id,name,abstract,country,st_x(point) as lng,st_y(point) as lat ";
        let wherePart = "  (1=1) ";
        if (name) {
            wherePart += ` AND lower(name) LIKE '${name}' `;
        }
        if ((lat !== null) && (lng !== null)) {
            if (!maxDistMeters) {
                maxDistMeters = 1000;
            }
            console.log("LL ", lat, lng);
            let distSql = ` ST_Distance_Sphere(ST_GeomFromText('POINT(${lng} ${lat})',4326),ST_Transform(point,4326)) `;
            colPart = `${distSql} as distance, ${colPart}`;
            wherePart += `AND ${distSql} <= ${maxDistMeters}`;
            if (order == null) {
                order = ["1", "id"];
            }
        }

        if (order == null) {
            order = ["name", "id"];
        }

        if ((limit == null) || (limit > 1000)) {
            limit = 1000;
        }
        let orderPart = "";
        for (let o of order) {
            if (orderPart.length > 0) {
                orderPart += ", ";
            }
            orderPart += o;
        }
        let query = `SELECT ${colPart} FROM locations WHERE ${wherePart} ORDER BY ${orderPart} LIMIT ${limit}`;
        console.log("query", query);
        if (categories) {
            for (let category of categories) {
                let col = locationTypes[category];
                if (col) {
                    query += ` AND ${col}=true `;
                }
            }
        }
        query += " LIMIT 100";
        return new Promise((resolve, reject) => {
            pool.query(query).then((data) => {
                let res = [];
                for (let row of data.rows) {
                    let place = new Place();
                    place.fromJSON(row);
                    res.push(place);
                }
                resolve(res);
            });
        });


    }


    return {
        getPlacesServlet: getPlacesServlet,
        getPlacesSql: getPlacesSql
    }


}

/*
POSSIBLE CATEGORIES
["CITY", "NATURE", "MAJOR", "POI", "PEAK", "THEMEPARK", "CASTLE", "MUSEUM", "ZOO", "UNESCO", "HERITAGERAILWAY", "SKIAREA", "BEACH", "AIRPORT", "RAILSTATION"]
*/


let a1 = process.argv[1];

//JUST FOR TESTING
if ((a1) && (a1.indexOf("LocationsService.js") > 0)) {
    var ls = LocationService();
    res = ls.getPlacesServlet({
        lat: 47.3769, lng: 8.5417,
        categories: [], // categories from list if empty all categories are returned
        maxDistMeters: 50000,
        order: ["1", "id"],
        limit: 10
    })
    console.log(res);
}

module.exports = LocationService;


