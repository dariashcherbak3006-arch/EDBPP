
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

});

