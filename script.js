
var loading = false;
var favoriteUsers = [];


$(document).ready(function () {

   
    var stored = localStorage.getItem("favorites");
    if (stored) {
        favoriteUsers = JSON.parse(stored);
    }


    showFavoritesOnStart();
    updateFavoritesCount();


    loadUsers();

 
    $(".connected").sortable({
        connectWith: ".connected",
        items: ".user-box",  

      
        update: function () {
            updateButtonsBasedOnLocation();
            rebuildFavoritesFromDom();
        }
    }).disableSelection();

 
    $(window).on("scroll", function () {
        if (loading) return;

        var scrollTop = $(window).scrollTop();
        var windowHeight = $(window).height();
        var docHeight = $(document).height();

        if (scrollTop + windowHeight >= docHeight - 50) {
            loadUsers();
        }
    });
});


function loadUsers() {
    loading = true;
    $("#loading").removeClass("d-none");

    $.get("https://randomuser.me/api/?results=5", function (data) {

        data.results.forEach(function (user) {
            var fullName = user.name.first + " " + user.name.last;
            var email = user.email;
            var age = user.dob.age;
            var picture = user.picture.medium;

        
            var html = `
        <div class="user-box"
             data-name="${fullName}"
             data-email="${email}"
             data-age="${age}"
             data-picture="${picture}">
          <div class="card border-0 shadow-sm">
            <div class="card-body d-flex align-items-center">
              <img src="${picture}" class="user-avatar me-3" alt="${fullName}">
              <div class="flex-grow-1">
                <h6 class="mb-1">${fullName}</h6>
                <div class="small text-muted">Age: ${age}</div>
                <div class="small text-muted">Email: ${email}</div>
              </div>
              <button class="btn btn-sm btn-primary ms-2" onclick="addToFavorites(this)">
                Add
              </button>
            </div>
          </div>
        </div>
      `;

            $("#users").append(html);
        });

        $("#loading").addClass("d-none");
        loading = false;
        $(".connected").sortable("refresh");
    });
}


function addToFavorites(button) {
    var box = $(button).closest(".user-box");

    $("#favorites").append(box);


    $(button)
        .removeClass("btn-primary")
        .addClass("btn-danger")
        .text("Remove")
        .attr("onclick", "removeFavorite(this)");

    rebuildFavoritesFromDom();
}


function removeFavorite(button) {
    var box = $(button).closest(".user-box");

  
    $("#users").append(box);

  
    $(button)
        .removeClass("btn-danger")
        .addClass("btn-primary")
        .text("Add")
        .attr("onclick", "addToFavorites(this)");

    rebuildFavoritesFromDom();
}

function updateButtonsBasedOnLocation() {
   
    $("#favorites .user-box").each(function () {
        var btn = $(this).find("button");
        btn
            .removeClass("btn-primary")
            .addClass("btn-danger")
            .text("Remove")
            .attr("onclick", "removeFavorite(this)");
    });

  
    $("#users .user-box").each(function () {
        var btn = $(this).find("button");
        btn
            .removeClass("btn-danger")
            .addClass("btn-primary")
            .text("Add")
            .attr("onclick", "addToFavorites(this)");
    });
}


function rebuildFavoritesFromDom() {
    favoriteUsers = [];

    $("#favorites .user-box").each(function () {
        var box = $(this);

        var obj = {
            name: box.data("name"),
            email: box.data("email"),
            age: box.data("age"),
            picture: box.data("picture")
        };

        favoriteUsers.push(obj);
    });

    localStorage.setItem("favorites", JSON.stringify(favoriteUsers));
    updateFavoritesCount();
}


function showFavoritesOnStart() {
    $("#favorites").html("");

    favoriteUsers.forEach(function (user) {

        var html = `
      <div class="user-box"
           data-name="${user.name}"
           data-email="${user.email}"
           data-age="${user.age}"
           data-picture="${user.picture}">
        <div class="card border-0 shadow-sm">
          <div class="card-body d-flex align-items-center">
            <img src="${user.picture}" class="user-avatar me-3" alt="${user.name}">
            <div class="flex-grow-1">
              <h6 class="mb-1">${user.name}</h6>
              <div class="small text-muted">Age: ${user.age}</div>
              <div class="small text-muted">Email: ${user.email}</div>
            </div>
            <button class="btn btn-sm btn-danger ms-2" onclick="removeFavorite(this)">
              Remove
            </button>
          </div>
        </div>
      </div>
    `;

        $("#favorites").append(html);
    });
}


function updateFavoritesCount() {
    $("#favCount").text(favoriteUsers.length);
}
