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

   // //Funciones:
   //    renderizarCatalogo(listaProductos)
   //    calcularTotalCarrito()
   //    buscarCD(criterio)
   //    agregarAlCarrito(idProducto)
   //    procesarCompra()
   //    actualizarCarritoUI
   //    vaciarCarrito
   //    escucharBotonesAgregar

   async function cargarCatalogo(){
      try{
         const respuesta = await fetch('data/cds.json');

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

      for(let i = 0; i < listaProductos.length; i++){
         const cd = listaProductos[i];

         const article = document.createElement("article");
         article.classList.add("product-card");
         article.setAttribute("data-id", cd.id);

         article.innerHTML = `
            <div class="product-image">
               <img src="${cd.imagen}" alt="Cover de ${cd.titulo}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <h3 class="product-title">${cd.titulo}</h3>
            <p class="product-artist">${cd.artista}</p>
            <p class="product-price">${cd.precio.toFixed(2)}</p>
            <button class="add-to-cart" data-id="${cd.id}">Add to Cart</button>
         `;
      
         contenedorProductos.appendChild(article);
      }

      escucharBotonesAgregar();
   }

   function calcularTotalCarrito(){
      let subtotal = 0;

      for(const item of carrito){
         subtotal += item.precio * item.cantidad;
      }

      let totalFinal = subtotal;
      if (subtotal >= 50) {                                        // Si el subtotal supera los $50, se aplica un 10% de descuento.
         const descuento = subtotal * 0.10;
         totalFinal = subtotal - descuento;
         totalMontoElemento.innerHTML = `${totalFinal.toFixed(2)} <small style="color: green;">(10% off aplicado!)</small>`;
      } else {
         totalMontoElemento.textContent = totalFinal.toFixed(2);
      }

      return totalFinal;
   }

   function buscarCD(criterio){
      const resultados = catalogoCDs.filter(cd =>
         cd.titulo.toLowerCase().includes(criterio.toLowerCase())  || 
         cd.artista.toLowerCase().includes(criterio.toLowerCase())
      );
      renderizarCatalogo(resultados);
   }

   function agregarAlCarrito(idProducto){
      const productoEncontrado = catalogoCDs.find(cd => cd.id === idProducto);

      if(!productoEncontrado) return;

      const productoEnCarrito = carrito.find(item => item.id === idProducto);

      if(productoEnCarrito){
         productoEnCarrito.cantidad += 1;
      }else{
         carrito.push({
            id: productoEncontrado.id,
            titulo: productoEncontrado.titulo,
            precio: productoEncontrado.precio,
            cantidad: 1
         });
      }

      actualizarCarritoUI();
   }

   function procesarCompra(){
      if(carrito.length === 0){
         alert("Tu carrito esta vacio, agrega productos.");
      }else{
         const total  = calcularTotalCarrito();
         alert(`Gracias por su compra! \nCompra total: $${total.toFixed(2)}\nBorahae! 💜`);

         vaciarCarrito();
      }
   }

   function actualizarCarritoUI(){
      contenedorCarrito.innerHTML = "";

      if(carrito.length === 0){
         contenedorCarrito.innerHTML = `<p id="cart-empty-msg">Tu carrito esta vacío.</p>`;
         contadorCarrito.textContent = "0";
      }else{
         let totalUnidades = 0;

         carrito.forEach(item => {
            totalUnidades += item.cantidad;

            const div = document.createElement("div");
            div.classList.add("cart-item");
            div.style.display = "flex";
            div.style.justifyContent = "space-between";
            div.style.marginBottom = "3vh";

            div.innerHTML = `
               <span><strong>${item.titulo}</strong> (x${item.cantidad})</span>
               <span>$${(item.precio * item.cantidad).toFixed(2)}</span>
            `;
            contenedorCarrito.appendChild(div);
         });

         contadorCarrito.textContent = totalUnidades;
      }

      calcularTotalCarrito();
   }

   function vaciarCarrito(){
      carrito = [];
      actualizarCarritoUI();
   }

   function escucharBotonesAgregar(){
      const botonesAgregar = document.querySelectorAll(".add-to-cart");
      botonesAgregar.forEach(boton => {
         boton.addEventListener("click", (e) => {
            const id = e.target.getAttributet("data-id");
            agregarAlCarrito(id);
         });
      });
   }

   botonVaciar.addEventListener("click", vaciarCarrito);
   botonCheckout.addEventListener("click", procesarCompra);

   renderizarCatalogo(catalogoCDs);
});
