const input = document.getElementById("input");
const botonBuscar = document.getElementById("buscar");
const contenedor = document.getElementById("contenedor-recetas");

function mostrarRecetas(meals) {
    contenedor.innerHTML = "";
    
    meals.forEach(receta => {
        const tarjeta = document.createElement("div");
        tarjeta.classList.add("tarjeta");
        
        tarjeta.innerHTML = `
            <img src="${receta.strMealThumb}" alt="${receta.strMeal}">
            <h2>${receta.strMeal}</h2>
            <p><strong>Categoría:</strong> ${receta.strCategory}</p>
            <p><strong>País:</strong> ${receta.strArea}</p>
            <button class="ver-receta">Ver receta</button>
            <div class="detalle-expandido hidden"></div>
        `;
        
        contenedor.appendChild(tarjeta);

        const boton = tarjeta.querySelector(".ver-receta");
        const contenedorDetalle = tarjeta.querySelector(".detalle-expandido");

        boton.addEventListener("click", () => {
            // Si no se han cargado los detalles en esta tarjeta aún, los generamos
            if (contenedorDetalle.innerHTML === "") {
                const ingredientesList = obtenerIngredientesHTML(receta);
                const pasosList = obtenerPasosHTML(receta.strInstructions);
                
                contenedorDetalle.innerHTML = `
                    <h3>Ingredientes:</h3>
                    <ul>${ingredientesList}</ul>
                    <h3>Pasos a seguir:</h3>
                    <ol class="lista-pasos">${pasosList}</ol>
                `;
            }

            // Alternar la visibilidad y cambiar el texto del botón
            contenedorDetalle.classList.toggle("hidden");
            if (contenedorDetalle.classList.contains("hidden")) {
                boton.textContent = "Ver receta";
            } else {
                boton.textContent = "Ocultar receta";
            }
        });
    });
}

function obtenerIngredientesHTML(receta) {
    let ingredientesHTML = "";
    for (let i = 1; i <= 20; i++) {
        const ingrediente = receta[`strIngredient${i}`];
        const cantidad = receta[`strMeasure${i}`];

        // Verificar que el ingrediente exista y no esté vacío
        if (ingrediente && ingrediente.trim() !== "") {
            ingredientesHTML += `
                <li><strong>${cantidad ? cantidad : ''}</strong> ${ingrediente}</li>
            `;
        }
    }
    return ingredientesHTML;
}

function obtenerPasosHTML(instrucciones) {
    if (!instrucciones) return "<li>No hay instrucciones disponibles.</li>";

    // Dividimos las instrucciones por saltos de línea (\r o \n)
    const lineas = instrucciones.split(/\r?\n/);
    let pasosHTML = "";

    lineas.forEach(linea => {
        const pasoLimpio = linea.trim();
        // Solo agregamos la línea a la lista si contiene texto
        if (pasoLimpio !== "") {
            pasosHTML += `<li>${pasoLimpio}</li>`;
        }
    });

    return pasosHTML;
}

botonBuscar.addEventListener("click", () => {
    if (!input.value.trim()) return;

    fetch(`https://www.themealdb.com/api/json/v1/1/search.php?s=${input.value}`)
        .then(res => res.json())
        .then(data => {
            if (data.meals) {
                mostrarRecetas(data.meals);
            } else {
                contenedor.innerHTML = "<p>No encontramos recetas con ese nombre.</p>";
            }
        })
        .catch(error => {
            console.error("Error al buscar recetas:", error);
            contenedor.innerHTML = "<p>Ocurrió un error al cargar las recetas.</p>";
        });
});