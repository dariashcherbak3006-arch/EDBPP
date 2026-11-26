
$(document).ready(function () {

  // Katzenbild laden
  $("#cat-button").click(function () {

    // Ladehinweis anzeigen
    $("#cat-image").text("Katzenbild wird geladen...");

    // API aufrufen
    $.getJSON("https://api.thecatapi.com/v1/images/search")

      .done(function (data) {

        // Bild-URL aus der API-Antwort lesen
        const imageUrl = data[0].url;

        // Neues Bild erstellen
        const image = $("<img>").attr({
          src: imageUrl,
          alt: "Zufälliges Katzenbild"
        });

        // Platzhalter durch das Bild ersetzen
        $("#cat-image").empty().append(image);

      })

      .fail(function () {

        // Fehlermeldung anzeigen
        $("#cat-image").text(
          "Das Katzenbild konnte nicht geladen werden."
        );

      });
});

  // Bitcoin-Preis laden
  $("#bitcoin-button").click(function () {

    $("#bitcoin-price").text("Bitcoin-Preis wird geladen...");

    $.getJSON(
      "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,chf"
    )

    .done(function (data) {

      const usd = data.bitcoin.usd;
      const chf = data.bitcoin.chf;

      const usdFormatted = usd.toLocaleString("en-US", {
        style: "currency",
        currency: "USD"
      });

      const chfFormatted = chf.toLocaleString("de-CH", {
        style: "currency",
        currency: "CHF"
      });

      $("#bitcoin-price").html(`
        <p><strong>USD:</strong> ${usdFormatted}</p>
        <p><strong>CHF:</strong> ${chfFormatted}</p>
      `);

    })

    .fail(function () {
      $("#bitcoin-price").text(
        "Der Bitcoin-Preis konnte nicht geladen werden."
      );
    });

  });

  // Bitcoin-Diagramm laden
  function loadBitcoinChart() {

    const url =
      "https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=chf&days=1";

    $.getJSON(url)

      .done(function (data) {

        const prices = data.prices;

        Highcharts.chart("bitcoin-chart", {
          chart: {
            type: "areaspline",
            backgroundColor: "transparent",
            height: 260
          },

          title: {
            text: null
          },

          credits: {
            enabled: false
          },

          legend: {
            enabled: false
          },

          xAxis: {
            type: "datetime"
          },

          
            yAxis: {
            title: {
         text: null
        },
  min: null,
  startOnTick: false,
  endOnTick: false,
  labels: {
    formatter: function () {
      return this.value.toLocaleString("de-CH") + " CHF";
    }
  }
},


          tooltip: {
            xDateFormat: "%d.%m.%Y %H:%M",
            valuePrefix: "CHF ",
            valueDecimals: 2
          },

          plotOptions: {
             areaspline: {
            threshold: null,
            fillColor: "rgba(233, 169, 190, 0.25)",
            marker: {
                 enabled: false
    }
  }
},

          series: [{
            name: "Bitcoin",
            color: "#737B4C",
            data: prices
          }]
        });

      })

      .fail(function () {
        $("#bitcoin-chart").text(
          "Das Bitcoin-Diagramm konnte nicht geladen werden."
        );
      });
  }

  // Diagramm beim Öffnen der Website laden
    loadBitcoinChart();

  // Wetterdaten für Zürich laden
  $("#weather-button").click(function () {

    // Koordinaten von Zürich
    const LAT = 47.3769;
    const LON = 8.5417;

    // Ladehinweis anzeigen
    $("#weather-data").text("Wetterdaten werden geladen...");

    // Open-Meteo API
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=temperature_2m&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&forecast_days=1&timezone=Europe/Zurich`;
    $.getJSON(url)

      .done(function (data) {
        // Aktuelle Temperatur
        const currentTemp = data.current.temperature_2m;
        // Wetterdaten auslesen
        const maxTemp = data.daily.temperature_2m_max[0];
        const minTemp = data.daily.temperature_2m_min[0];
        const precipitation = data.daily.precipitation_sum[0];

        // Ergebnisse anzeigen
        $("#weather-data").html(`
          <p><strong>Ort:</strong> Zürich, CH</p>
          <p><strong>Aktuelle Temperatur:</strong> ${currentTemp} °C</p>
          <p><strong>Max. Temperatur:</strong> ${maxTemp} °C</p>
          <p><strong>Min. Temperatur:</strong> ${minTemp} °C</p>
          <p><strong>Niederschlag:</strong> ${precipitation} mm</p>
        `);

      })

      .fail(function () {

        $("#weather-data").text(
          "Die Wetterdaten konnten nicht geladen werden."
        );

      });

  });

  
  
  // Gemeinsame Funktion: Ladestationen suchen
  function searchStations(searchLat, searchLon, locationName) {

    $("#charging-stations").text(
      "Ladestationen werden gesucht..."
    );

    // Schweizer Open-Data API
    const url =
      "https://data.geo.admin.ch/ch.bfe.ladestellen-elektromobilitaet/data/ch.bfe.ladestellen-elektromobilitaet_de.json";

    $.getJSON(url)

      .done(function (data) {

        // Entfernung zwischen zwei Orten berechnen
        function calculateDistance(lat1, lon1, lat2, lon2) {

          const R = 6371;
          const toRad = Math.PI / 180;

          const dLat = (lat2 - lat1) * toRad;
          const dLon = (lon2 - lon1) * toRad;

          const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * toRad) *
            Math.cos(lat2 * toRad) *
            Math.sin(dLon / 2) ** 2;

          return 2 * R * Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
          );
        }

        // Alle Stationen mit gültigen Koordinaten
        const stations = data.features
          .filter(function (station) {
            return station.geometry &&
              station.geometry.type === "Point" &&
              Array.isArray(station.geometry.coordinates);
          })
          .map(function (station) {

            const lon = station.geometry.coordinates[0];
            const lat = station.geometry.coordinates[1];

            return {
              properties: station.properties || {},
              distance: calculateDistance(
                searchLat, searchLon, lat, lon
              )
            };
          });

        // Nach Entfernung sortieren
        stations.sort(function (a, b) {
          return a.distance - b.distance;
        });

        // Fünf nächste Stationen auswählen
        const nearest = stations.slice(0, 5);

        const list = $("<ol>");

        nearest.forEach(function (station, index) {

          const description = $("<div>").html(
            station.properties.description || ""
          );

          let address = "Adresse nicht verfügbar";
          let network = "Ladestation " + (index + 1);

          // Adresse und Ladenetzwerk auslesen
          description.find("tr").each(function () {

            const cells = $(this).find("td");
            const label = cells.eq(0).text().trim();
            const value = cells.eq(1).text().trim();

            if (label === "Standort") {
              address = value;
            }

            if (label === "Ladenetzwerk") {
              network = value;
            }

          });

          // Unnötige Leerzeichen entfernen
          address = address.replace(/\s+,/g, ",");

          // Listeneintrag erstellen
          const item = $("<li>").addClass("mb-3");

          $("<strong>").text(network).appendTo(item);

          $("<div>")
            .text("Adresse: " + address)
            .appendTo(item);

          $("<div>")
            .text(
              "Entfernung: " +
              station.distance.toFixed(2) + " km"
            )
            .appendTo(item);

          list.append(item);

        });

        // Ergebnisse immer in derselben Box anzeigen
        $("#charging-stations")
          .empty()
          .append(
            $("<p>").text(
              "5 Ladestationen in der Nähe von " +
              locationName + ":"
            )
          )
          .append(list);

      })

      .fail(function () {

        $("#charging-stations").text(
          "Die Ladestationen konnten nicht geladen werden."
        );

      });

  }


  // 1. Bisherige Suche: Winterthur
  $("#stations-button").click(function () {

    searchStations(
      47.4988,
      8.7237,
      "Winterthur"
    );

  });


  // 2. Neue Suche: Postleitzahl
  $("#postal-button").click(function () {

    // PLZ aus dem Input-Feld lesen
    const postalCode = $("#postal-code").val().trim();

    // Prüfen, ob vier Ziffern eingegeben wurden
    if (!/^\d{4}$/.test(postalCode)) {

      $("#charging-stations").text(
        "Bitte gib eine gültige vierstellige PLZ ein."
      );

      return;
    }

    $("#charging-stations").text(
      "Postleitzahl wird gesucht..."
    );

    // API: Koordinaten einer Schweizer PLZ suchen
    const postalUrl =
      "https://api.zippopotam.us/ch/" +
      postalCode;

    $.getJSON(postalUrl)

      .done(function (data) {

        // Koordinaten aus der PLZ-API
        const place = data.places[0];

        const lat = Number(place.latitude);
        const lon = Number(place.longitude);

        const locationName =
          postalCode + " (" + place["place name"] + ")";

        // Gemeinsame Ladestationen-Funktion aufrufen
        searchStations(lat, lon, locationName);

      })

      .fail(function () {

        $("#charging-stations").text(
          "Diese Postleitzahl wurde nicht gefunden."
        );

      });

  });
  
  // Interaktive Karte von Winterthur
  let map = null;

  $("#map-button").click(function () {

    // Verhindern, dass die Karte mehrfach erstellt wird
    if (map !== null) {
      map.invalidateSize();
      return;
    }

    // Karte erstellen und auf Winterthur zentrieren
    map = L.map("map-container").setView(
      [47.4988, 8.7237],
      15
    );

    // Schweizer Karte von swisstopo
    L.tileLayer(
      "https://wmts.geo.admin.ch/1.0.0/ch.swisstopo.pixelkarte-farbe/default/current/3857/{z}/{x}/{y}.jpeg",
      {
        maxZoom: 18,
        attribution: "&copy; swisstopo"
      }
    ).addTo(map);

    // Ladestationen aus Schweizer Open Data laden
    const url =
      "https://data.geo.admin.ch/ch.bfe.ladestellen-elektromobilitaet/data/ch.bfe.ladestellen-elektromobilitaet_de.json";

    $.getJSON(url)

      .done(function (data) {

        const WINT_LAT = 47.4988;
        const WINT_LON = 8.7237;

        // Entfernung berechnen
        function calculateDistance(lat1, lon1, lat2, lon2) {

          const R = 6371;
          const toRad = Math.PI / 180;

          const dLat = (lat2 - lat1) * toRad;
          const dLon = (lon2 - lon1) * toRad;

          const a =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(lat1 * toRad) *
            Math.cos(lat2 * toRad) *
            Math.sin(dLon / 2) ** 2;

          return 2 * R * Math.atan2(
            Math.sqrt(a),
            Math.sqrt(1 - a)
          );
        }

        // Standorte und Entfernungen bestimmen
        const stations = data.features
          .filter(function (station) {
            return station.geometry &&
              station.geometry.type === "Point" &&
              Array.isArray(station.geometry.coordinates);
          })
          .map(function (station) {

            const lon = station.geometry.coordinates[0];
            const lat = station.geometry.coordinates[1];

            return {
              lat: lat,
              lon: lon,
              properties: station.properties || {},
              distance: calculateDistance(
                WINT_LAT, WINT_LON, lat, lon
              )
            };
          });

        // Fünf nächstgelegene Stationen auswählen
        stations.sort(function (a, b) {
          return a.distance - b.distance;
        });

        const nearest = stations.slice(0, 5);

        // Grenzen für alle Marker sammeln
        const bounds = [];

        nearest.forEach(function (station, index) {

          // Adresse und Ladenetzwerk auslesen
          const description = $("<div>").html(
            station.properties.description || ""
          );

          let address = "Adresse nicht verfügbar";
          let network = "Ladestation " + (index + 1);

          description.find("tr").each(function () {

            const cells = $(this).find("td");
            const label = cells.eq(0).text().trim();
            const value = cells.eq(1).text().trim();

            if (label === "Standort") {
              address = value;
            }

            if (label === "Ladenetzwerk") {
              network = value;
            }

          });

          // Popup-Inhalt sicher als HTML-Elemente erstellen
          const popup = $("<div>");

          $("<strong>").text(network).appendTo(popup);

          $("<div>")
            .text(address)
            .appendTo(popup);

          $("<div>")
            .text(
              "Entfernung: " +
              station.distance.toFixed(2) + " km"
            )
            .appendTo(popup);

          // Marker auf der Karte platzieren
          L.marker([station.lat, station.lon])
            .addTo(map)
            .bindPopup(popup.html());

          bounds.push([station.lat, station.lon]);

        });

        // Alle fünf Stationen auf der Karte sichtbar machen
        if (bounds.length > 0) {
          map.fitBounds(bounds, {
            padding: [35, 35],
            maxZoom: 16
          });
        }

      })

      .fail(function () {
        alert("Die Ladestationen konnten nicht geladen werden.");
      });

  });

  // Ort auf der Karte suchen
  $("#map-search-button").click(function () {

    // Ortsname aus dem Eingabefeld lesen
    const location = $("#map-location").val().trim();

    // Prüfen, ob ein Ort eingegeben wurde
    if (location === "") {
      $("#map-search-message").text(
        "Bitte gib einen Ort ein."
      );
      return;
    }

    $("#map-search-message").text(
      "Ort wird gesucht..."
    );

    // Open-Meteo Geocoding API
    const url =
      "https://geocoding-api.open-meteo.com/v1/search";

    $.getJSON(url, {
      name: location,
      count: 10,
      language: "de",
      format: "json"
    })

      .done(function (data) {

        // Prüfen, ob Ergebnisse vorhanden sind
        if (!data.results || data.results.length === 0) {
          $("#map-search-message").text(
            "Ort wurde nicht gefunden."
          );
          return;
        }

        // Schweizer Orte bevorzugen
        const place = data.results.find(function (result) {
          return result.country_code === "CH";
        });

        if (!place) {
          $("#map-search-message").text(
            "Kein passender Ort in der Schweiz gefunden."
          );
          return;
        }

        // Koordinaten des Ortes
        const lat = place.latitude;
        const lon = place.longitude;

        // Karte erstellen, falls sie noch nicht geöffnet wurde
        if (map === null) {
          $("#map-button").click();
        }

        // Karte auf den gesuchten Ort zentrieren
        map.setView([lat, lon], 13);

        // Marker für den gesuchten Ort setzen
        L.marker([lat, lon])
          .addTo(map)
          .bindPopup(
            $("<div>").text(
              place.name + ", " + place.country
            ).html()
          )
          .openPopup();

        // Erfolgsmeldung anzeigen
        $("#map-search-message").text(
          "Karte wurde auf " + place.name + " zentriert."
        );

      })

      .fail(function () {
        $("#map-search-message").text(
          "Der Ort konnte nicht gesucht werden."
        );
      });

  });

  }); // Ende von document.ready

  // Wetterdiagramm für die nächsten 5 Tage
  function loadWeatherChart() {

    // MeteoSwiss Wetterdaten für Zürich
    const url =
      "https://api.open-meteo.com/v1/forecast?" +
      "latitude=47.3769&longitude=8.5417" +
      "&hourly=temperature_2m,precipitation" +
      "&models=meteoswiss_icon_ch2" +
      "&forecast_days=5" +
      "&timezone=GMT";

    $.getJSON(url)

      .done(function (data) {

        // Wetterdaten aus der API
        const times = data.hourly.time;
        const temperatures = data.hourly.temperature_2m;
        const precipitation = data.hourly.precipitation;

        // Daten für Highcharts vorbereiten
        const temperatureData = [];
        const precipitationData = [];

        for (let i = 0; i < times.length; i++) {

          const timestamp = new Date(
            times[i] + "Z"
          ).getTime();

          temperatureData.push([
            timestamp,
            temperatures[i]
          ]);

          precipitationData.push([
            timestamp,
            precipitation[i]
          ]);
        }

        // Diagramm erstellen
        Highcharts.chart("weather-chart", {

          chart: {
            backgroundColor: "#F8F1E9",
            zooming: {
              type: "x"
            }
          },

          title: {
            text: "Wettervorhersage Zürich",
            style: {
              fontSize: "16px",
              color: "#303426"
            }
          },

          subtitle: {
            text: "Temperatur und Niederschlag – 5 Tage"
          },

          xAxis: {
            type: "datetime",
            tickInterval: 24 * 3600 * 1000,
            labels: {
              format: "{value:%d.%m.}"
            },
            crosshair: true
          },

          yAxis: [
            {
              title: {
                text: "Niederschlag (mm)"
              },
              min: 0,
              gridLineWidth: 0
            },
            {
              title: {
                text: "Temperatur (°C)"
              },
              offset: 45,
              gridLineColor: "#E0DDD5"
            }
          ],

          tooltip: {
            shared: true,
            xDateFormat: "%d.%m.%Y, %H:%M"
          },

          plotOptions: {
            spline: {
              marker: {
                enabled: false
              },
              lineWidth: 2.5
            },
            column: {
              pointRange: 3600 * 1000,
              pointPadding: 0.05,
              groupPadding: 0,
              borderWidth: 0
            }
          },

          series: [
            {
              name: "Temperatur",
              type: "spline",
              data: temperatureData,
              color: "#E9A9BE",
              yAxis: 1,
              zIndex: 2,
              tooltip: {
                valueSuffix: " °C"
              }
            },
            {
              name: "Niederschlag",
              type: "column",
              data: precipitationData,
              color: "#737B4C",
              yAxis: 0,
              zIndex: 1,
              tooltip: {
                valueSuffix: " mm"
              }
            }
          ],

          credits: {
            enabled: false
          }

        });

      })

      .fail(function () {
        $("#weather-chart").text(
          "Die Wettervorhersage konnte nicht geladen werden."
        );
      });

  }

  // Wetterdiagramm automatisch laden
  loadWeatherChart();

  // GET-Request: Google-Bildersuche
  $("#google-button").click(function () {

    // Suchbegriff definieren
    const animal = "Cute cats images";

    // Google-Bildersuche URL erstellen
    const url =
      "https://www.google.com/search?q=" +
      encodeURIComponent(animal) +
      "&tbm=isch";

    // Google-Bildersuche in einem neuen Tab öffnen
    window.open(url, "_blank", "noopener");

  });
