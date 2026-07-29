document.addEventListener("DOMContentLoaded", () => {       //espero que cargue contenido

   let catalogoCDs = [];
   let carrito = [];
   //Referencia al dom
   const contenedorProductos = document.getElementById("products-grid");
   const contenedorCarrito = document.getElementById("cart-items");
   const contadorCarrito = document.getElementById("cart-count");
   const totalMontoElemento = document.getElementById("cart-total-amount");
   const botonVaciar = document.getElementById("clear-cart-btn");
   const botonCheckout = document.getElementById("checkout-btn");

   async function cargarCatalogo(){
      try{
         const respuesta = await fetch('/data/cds.json');

         if(!respuesta.ok){
            throw new Error(`Error al cargar JSON: ${respuesta.status}`);
         }

         catalogoCDs = await respuesta.json();

         renderizarCatalogo(catalogoCDs);
      } catch (error){
         console.error("Hubo un problema al cargar los Cds: ", error);
         contenedorProductos.innerHTML = `<p>Error al cargar el catálogo de productos.</p>`;
      }
   }

   cargarCatalogo();

   function renderizarCatalogo(listaProductos){       //renderiza dinamicamente el catalogo de CDs desde el json
      contenedorProductos.innerHTML = "";

      listaProductos.forEach(cd => {
         const article = document.createElement("article");
         article.classList.add("product-card");
         article.setAttribute("data-id", cd.id);

         article.innerHTML = `
            <div class="product-image">Cover</div>
            <h3 class="product-title">${cd.titulo}</h3>
            <p class="product-artist">${cd.artista}</p>
            <p class="product-price">${cd.precio.toFixed(2)}</p>
            <button class="add-to-cart" data-id="${cd.id}">Add to Cart</button>
         `;

         contenedorProductos.appendChild(article);
      });

      escucharBotoncesAgregar();
   }
});
