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
   const formularioAgregarCD = document.getElementById("add-cd-form");

   class CD{
      constructor(id, titulo, artista, precio, genero, imagen){
         this.id = id;
         this.titulo = titulo;
         this.artista = artista;
         this.precio = Number(precio);
         this.genero = genero;
         this.imagen = imagen || "/img/default.png"
      }
      obtenerPrecioFormateado(){
         return `$${this.precio.toFixed(2)}`;
      }
      aplicarDescuento(porcentaje){
         const descuento = (this.precio * porcentaje) / 100;
         this.precio = this.precio - descuento;
         return this.precio;
      }
   }

   // //Funciones:
   //    renderizarCatalogo(listaProductos)
   //    calcularTotalCarrito()
   //    buscarCD(criterio)
   //    agregarAlCarrito(idProducto)
   //    procesarCompra()
   //    actualizarCarritoUI
   //    vaciarCarrito
   //    escucharBotonesAgregar
   //    agregarNuevoCD
   //    eliminarDelCarrito
   //    escucharBotonesEliminar

   function agregarNuevoCD(id, titulo, artista, precio, genero ,imagen){
      const nuevoCD = new CD(id, titulo, artista, precio, genero ,imagen);
      catalogoCDs.push(nuevoCD);
      renderizarCatalogo(catalogoCDs);
   }

   async function cargarCatalogo(){
      try{
         const respuesta = await fetch('data/cds.json');

         if(!respuesta.ok){
            throw new Error(`Error al cargar JSON: ${respuesta.status}`);
         }

         // catalogoCDs = await respuesta.json();
         const datosRaw = await respuesta.json();

         catalogoCDs = datosRaw.map(item => new CD(
            item.id,
            item.titulo,
            item.artista,
            item.precio,
            item.genero,
            item.imagen
         ));

         renderizarCatalogo(catalogoCDs);
      } catch (error){
         console.error("Hubo un problema al cargar los Cds: ", error);
         contenedorProductos.innerHTML = `<p>Error al cargar el catálogo de productos.</p>`;
      }
   }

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
            <p class="product-price">${cd.obtenerPrecioFormateado()}</p>
            <button class="add-to-cart" data-id="${cd.id}">Agregar al carrito</button>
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
            div.style.alignItems = "center";
            div.style.marginBottom = "1.5vh";
            div.style.padding = "0.5rem";
            div.style.borderBottom = "1px solid #eee";

            div.innerHTML = `
               <div>
                  <strong>${item.titulo}</strong> (x${item.cantidad})
                  <br>
                  <small>$${(item.precio * item.cantidad).toFixed(2)}</small>
               </div>
               <button class="remove-from-cart-btn" data-id="${item.id}" >
                  ❌
               </button>
            `;
            contenedorCarrito.appendChild(div);
         });

         contadorCarrito.textContent = totalUnidades;
         escucharBotonesEliminar();
      }

      calcularTotalCarrito();
   }

   function vaciarCarrito(){
      carrito = [];
      actualizarCarritoUI();
   }

   function eliminarDelCarrito(idProducto){
      const productoEnCarrito = carrito.find(item => item.id === idProducto);

      if (!productoEnCarrito) return;

      if (productoEnCarrito.cantidad > 1) {
         productoEnCarrito.cantidad -= 1;
      } else {
         carrito = carrito.filter(item => item.id !== idProducto);
      }

      actualizarCarritoUI();
   }

   function escucharBotonesAgregar(){
      const botonesAgregar = document.querySelectorAll(".add-to-cart");
      botonesAgregar.forEach(boton => {
         boton.addEventListener("click", (e) => {
            const id = e.target.getAttribute("data-id");
            agregarAlCarrito(id);
         });
      });
   }

   function escucharBotonesEliminar() {
      const botonesEliminar = document.querySelectorAll(".remove-from-cart-btn");
      botonesEliminar.forEach(boton => {
         boton.addEventListener("click", (e) => {
            const id = e.currentTarget.getAttribute("data-id");
            eliminarDelCarrito(id);
         });
      });
   }

   // EVENTO: Capturar envío del formulario de nuevo CD
   if (formularioAgregarCD) {
      formularioAgregarCD.addEventListener("submit", (e) => {
         e.preventDefault();

         // Obtenemos los valores ingresados
         const titulo = document.getElementById("cd-title").value;
         const artista = document.getElementById("cd-artist").value;
         const precio = document.getElementById("cd-price").value;
         const genero = document.getElementById("cd-genre").value;
         const imagen = document.getElementById("cd-image").value;

         // Creamos un ID único usando la marca de tiempo (timestamp)
         const nuevoId = `cd-${Date.now()}`;

         // Instanciamos el nuevo CD con el constructor de la Clase CD
         const nuevoCD = new CD(nuevoId, titulo, artista, precio, genero, imagen);

         // Agregamos la instancia al catálogo y actualizamos la grilla
         catalogoCDs.push(nuevoCD);
         renderizarCatalogo(catalogoCDs);

         // Limpiamos los campos del formulario
         formularioAgregarCD.reset();
         alert(`¡Se ha agregado "${titulo}" al catálogo con éxito!`);
      });
   }

   botonVaciar.addEventListener("click", vaciarCarrito);
   botonCheckout.addEventListener("click", procesarCompra);

   
   cargarCatalogo();             
   renderizarCatalogo(catalogoCDs);
});


// // Constructures de objetos
// function Persona(nombre, edad, calle){
//    this.nombre = nombre;
//    this.edad = edad;
//    this.calle = calle;
//    this.hablar = function(){ console.log("Hola SOY " + this.nombre) }         //metodo personalizado
// }

// const persona1 = new Persona("Maria", 25, "Av. Corrientes 1770");    //objeto
// const persona2 = new Persona("Juan", 50, "Av. Cordoba 1515");

//persona1.hablar();             //metodo personalizado, llamada
// persona2.hablar();

// metodos generales

   // .length              //propiedades o metodos integrados
   // .loUpperCase()