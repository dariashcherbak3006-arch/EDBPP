
$(document).ready(function () {

  // Bewerbungsformular testen
  $("#application-form").submit(function (event) {

    // Tatsächliches Absenden verhindern
    event.preventDefault();

    alert("Das Bewerbungsformular wurde erfolgreich ausgefüllt!");

  });

});
