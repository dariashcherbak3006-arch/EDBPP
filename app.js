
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

});
