/*
 * EDA-264 · SERVICE WORKER de Edades: el juego queda guardado en el móvil.
 *
 * Es una PLANTILLA: `herramientas/genera-sw.mjs` la completa en cada `npm run build` con la
 * versión (un hash del contenido de todo `dist/`) y la lista de ficheros, y la deja en
 * `dist/sw.js`. `publicar.sh` copia `dist/` entero, así que no tuvo que cambiar.
 *
 * Reglas, y por qué (la que importa: NADIE se queda atrapado en una versión vieja):
 *   · Los ficheros de `assets/` llevan el hash en el nombre (Vite): son inmutables → caché
 *     primero. Una versión nueva trae nombres nuevos, así que lo viejo no estorba.
 *   · `index.html` (la navegación) va RED PRIMERO, con `no-cache` y 3 s de plazo: con red, el
 *     jugador recibe SIEMPRE el índice nuevo —y con él los hashes nuevos— aunque el service
 *     worker viejo siga activo. Sin red (o con una red que tarda más de 3 s) sale el de la
 *     caché. Es lo que evita quedarse en una versión vieja.
 *   · Lo demás (audio, portadas, iconos, manifiesto) NO lleva hash: caché y se revalida detrás.
 *   · Dos GENERACIONES: al activarse una versión se conserva lo de la anterior. Una pestaña que
 *     siga abierta con el JS viejo pide todavía sus .glb de siempre, y `publicar.sh` ya los
 *     borró del servidor: sin esto los vería desaparecer a mitad de partida.
 *   · La instalación bloquea solo lo CRÍTICO (índice, JS, CSS, wasm, fuentes: ~3 MB). El resto
 *     (~115 MB de modelos, texturas y audio) se baja detrás, en el activate y cada vez que la
 *     página lo pide, y es incremental: lo ya guardado no se vuelve a bajar.
 */
const VERSION = "374f8b44d016";
/**
 * [ruta relativa al scope, clase]:
 *   "c" crítico e inmutable (JS, CSS, wasm, fuentes de assets/) · "x" crítico y mutable (índice, manifiesto)
 *   "i" inmutable no crítico (modelos, texturas de assets/) · "m" mutable no crítico (audio, portadas, iconos)
 */
const LISTA = [["arte-menu/bandos/358c8b.webp","m"],["arte-menu/bandos/3f72b5.webp","m"],["arte-menu/bandos/666a70.webp","m"],["arte-menu/bandos/7659a8.webp","m"],["arte-menu/bandos/93bfa6.webp","m"],["arte-menu/bandos/b58132.webp","m"],["arte-menu/bandos/c8bea5.webp","m"],["arte-menu/bandos/d05a4e.webp","m"],["arte-menu/d1/campamento.webp","m"],["arte-menu/d1/derrota@2x.webp","m"],["arte-menu/d1/derrota@3x.webp","m"],["arte-menu/d1/iconos/ajustes@1x.webp","m"],["arte-menu/d1/iconos/ajustes@2x.webp","m"],["arte-menu/d1/iconos/ajustes@3x.webp","m"],["arte-menu/d1/iconos/aspecto@1x.webp","m"],["arte-menu/d1/iconos/aspecto@2x.webp","m"],["arte-menu/d1/iconos/aspecto@3x.webp","m"],["arte-menu/d1/iconos/ayuda@1x.webp","m"],["arte-menu/d1/iconos/ayuda@2x.webp","m"],["arte-menu/d1/iconos/ayuda@3x.webp","m"],["arte-menu/d1/iconos/bloqueado@1x.webp","m"],["arte-menu/d1/iconos/bloqueado@2x.webp","m"],["arte-menu/d1/iconos/bloqueado@3x.webp","m"],["arte-menu/d1/iconos/campamento@1x.webp","m"],["arte-menu/d1/iconos/campamento@2x.webp","m"],["arte-menu/d1/iconos/campamento@3x.webp","m"],["arte-menu/d1/iconos/cerrar@1x.webp","m"],["arte-menu/d1/iconos/cerrar@2x.webp","m"],["arte-menu/d1/iconos/cerrar@3x.webp","m"],["arte-menu/d1/iconos/coleccion@1x.webp","m"],["arte-menu/d1/iconos/coleccion@2x.webp","m"],["arte-menu/d1/iconos/coleccion@3x.webp","m"],["arte-menu/d1/iconos/completa@1x.webp","m"],["arte-menu/d1/iconos/completa@2x.webp","m"],["arte-menu/d1/iconos/completa@3x.webp","m"],["arte-menu/d1/iconos/cronica@1x.webp","m"],["arte-menu/d1/iconos/cronica@2x.webp","m"],["arte-menu/d1/iconos/cronica@3x.webp","m"],["arte-menu/d1/iconos/diaria@1x.webp","m"],["arte-menu/d1/iconos/diaria@2x.webp","m"],["arte-menu/d1/iconos/diaria@3x.webp","m"],["arte-menu/d1/iconos/emblema@1x.webp","m"],["arte-menu/d1/iconos/emblema@2x.webp","m"],["arte-menu/d1/iconos/emblema@3x.webp","m"],["arte-menu/d1/iconos/gema@1x.webp","m"],["arte-menu/d1/iconos/gema@2x.webp","m"],["arte-menu/d1/iconos/gema@3x.webp","m"],["arte-menu/d1/iconos/gemas-monton@1x.webp","m"],["arte-menu/d1/iconos/gemas-monton@2x.webp","m"],["arte-menu/d1/iconos/gemas-monton@3x.webp","m"],["arte-menu/d1/iconos/logros@1x.webp","m"],["arte-menu/d1/iconos/logros@2x.webp","m"],["arte-menu/d1/iconos/logros@3x.webp","m"],["arte-menu/d1/iconos/marco@1x.webp","m"],["arte-menu/d1/iconos/marco@2x.webp","m"],["arte-menu/d1/iconos/marco@3x.webp","m"],["arte-menu/d1/iconos/mecenas@1x.webp","m"],["arte-menu/d1/iconos/mecenas@2x.webp","m"],["arte-menu/d1/iconos/mecenas@3x.webp","m"],["arte-menu/d1/iconos/multijugador@1x.webp","m"],["arte-menu/d1/iconos/multijugador@2x.webp","m"],["arte-menu/d1/iconos/multijugador@3x.webp","m"],["arte-menu/d1/iconos/nivel@1x.webp","m"],["arte-menu/d1/iconos/nivel@2x.webp","m"],["arte-menu/d1/iconos/nivel@3x.webp","m"],["arte-menu/d1/iconos/pack-inicio@1x.webp","m"],["arte-menu/d1/iconos/pack-inicio@2x.webp","m"],["arte-menu/d1/iconos/pack-inicio@3x.webp","m"],["arte-menu/d1/iconos/partida@1x.webp","m"],["arte-menu/d1/iconos/partida@2x.webp","m"],["arte-menu/d1/iconos/partida@3x.webp","m"],["arte-menu/d1/iconos/perfil@1x.webp","m"],["arte-menu/d1/iconos/perfil@2x.webp","m"],["arte-menu/d1/iconos/perfil@3x.webp","m"],["arte-menu/d1/iconos/premio-gordo@1x.webp","m"],["arte-menu/d1/iconos/premio-gordo@2x.webp","m"],["arte-menu/d1/iconos/premio-gordo@3x.webp","m"],["arte-menu/d1/iconos/racha@1x.webp","m"],["arte-menu/d1/iconos/racha@2x.webp","m"],["arte-menu/d1/iconos/racha@3x.webp","m"],["arte-menu/d1/iconos/recordatorio@1x.webp","m"],["arte-menu/d1/iconos/recordatorio@2x.webp","m"],["arte-menu/d1/iconos/recordatorio@3x.webp","m"],["arte-menu/d1/iconos/reto-cumplido@1x.webp","m"],["arte-menu/d1/iconos/reto-cumplido@2x.webp","m"],["arte-menu/d1/iconos/reto-cumplido@3x.webp","m"],["arte-menu/d1/iconos/retos@1x.webp","m"],["arte-menu/d1/iconos/retos@2x.webp","m"],["arte-menu/d1/iconos/retos@3x.webp","m"],["arte-menu/d1/iconos/ruleta@1x.webp","m"],["arte-menu/d1/iconos/ruleta@2x.webp","m"],["arte-menu/d1/iconos/ruleta@3x.webp","m"],["arte-menu/d1/iconos/tienda@1x.webp","m"],["arte-menu/d1/iconos/tienda@2x.webp","m"],["arte-menu/d1/iconos/tienda@3x.webp","m"],["arte-menu/d1/iconos/video@1x.webp","m"],["arte-menu/d1/iconos/video@2x.webp","m"],["arte-menu/d1/iconos/video@3x.webp","m"],["arte-menu/d1/iconos/volver@1x.webp","m"],["arte-menu/d1/iconos/volver@2x.webp","m"],["arte-menu/d1/iconos/volver@3x.webp","m"],["arte-menu/d1/jugar@2x.webp","m"],["arte-menu/d1/jugar@3x.webp","m"],["arte-menu/d1/panel@2x.webp","m"],["arte-menu/d1/panel@3x.webp","m"],["arte-menu/d1/rival.webp","m"],["arte-menu/d1/victoria@2x.webp","m"],["arte-menu/d1/victoria@3x.webp","m"],["arte-menu/dificultad/dificil.webp","m"],["arte-menu/dificultad/facil.webp","m"],["arte-menu/dificultad/normal.webp","m"],["arte-menu/hud/ac-avanzar-epoca.webp","m"],["arte-menu/hud/ac-derribar.webp","m"],["arte-menu/hud/ac-eliminar.webp","m"],["arte-menu/hud/ac-ociosos.webp","m"],["arte-menu/hud/ac-quitar-reunion.webp","m"],["arte-menu/hud/ac-reunion.webp","m"],["arte-menu/hud/ac-sembrar.webp","m"],["arte-menu/hud/ac-soltar.webp","m"],["arte-menu/hud/ac-traspaso.webp","m"],["arte-menu/hud/comodin-antorcha.webp","m"],["arte-menu/hud/comodin-cuerno.webp","m"],["arte-menu/hud/comodin-saco.webp","m"],["arte-menu/hud/ed-asentamiento.webp","m"],["arte-menu/hud/ed-babilonia.webp","m"],["arte-menu/hud/ed-capitolio.webp","m"],["arte-menu/hud/ed-casa.webp","m"],["arte-menu/hud/ed-centro.webp","m"],["arte-menu/hud/ed-cuartel.webp","m"],["arte-menu/hud/ed-establo.webp","m"],["arte-menu/hud/ed-fab-asedio.webp","m"],["arte-menu/hud/ed-fab-ciber.webp","m"],["arte-menu/hud/ed-fab-tanques.webp","m"],["arte-menu/hud/ed-faro.webp","m"],["arte-menu/hud/ed-fortaleza.webp","m"],["arte-menu/hud/ed-fundicion.webp","m"],["arte-menu/hud/ed-hospital.webp","m"],["arte-menu/hud/ed-ishtar.webp","m"],["arte-menu/hud/ed-lab-ciber.webp","m"],["arte-menu/hud/ed-maravilla.webp","m"],["arte-menu/hud/ed-mina.webp","m"],["arte-menu/hud/ed-molino.webp","m"],["arte-menu/hud/ed-muro.webp","m"],["arte-menu/hud/ed-puerta.webp","m"],["arte-menu/hud/ed-templo.webp","m"],["arte-menu/hud/ed-tiro.webp","m"],["arte-menu/hud/ed-torre.webp","m"],["arte-menu/hud/mj-canteria.webp","m"],["arte-menu/hud/mj-herreria.webp","m"],["arte-menu/hud/mj-logistica.webp","m"],["arte-menu/hud/res-comida.webp","m"],["arte-menu/hud/res-hierro.webp","m"],["arte-menu/hud/res-madera.webp","m"],["arte-menu/hud/res-oro.webp","m"],["arte-menu/hud/res-piedra.webp","m"],["arte-menu/hud/res-poblacion.webp","m"],["arte-menu/hud/ui-menu.webp","m"],["arte-menu/hud/ui-pausa.webp","m"],["arte-menu/hud/ui-silencio.webp","m"],["arte-menu/hud/ui-sonido.webp","m"],["arte-menu/hud/un-aereo.webp","m"],["arte-menu/hud/un-aldeano.webp","m"],["arte-menu/hud/un-asedio.webp","m"],["arte-menu/hud/un-blindado.webp","m"],["arte-menu/hud/un-caballeria.webp","m"],["arte-menu/hud/un-canino.webp","m"],["arte-menu/hud/un-choque.webp","m"],["arte-menu/hud/un-ciber.webp","m"],["arte-menu/hud/un-distancia.webp","m"],["arte-menu/hud/un-explorador.webp","m"],["arte-menu/hud/un-heroe.webp","m"],["arte-menu/hud/un-lancero.webp","m"],["arte-menu/hud/un-milicia.webp","m"],["arte-menu/hud/un-polvora.webp","m"],["arte-menu/hud/un-sanador.webp","m"],["arte-menu/portada-menu-color.png","m"],["arte-menu/portada-menu.jpg","m"],["arte-menu/ui/banderin-fin.webp","m"],["arte-menu/ui/banderin.webp","m"],["arte-menu/ui/btn-placa.webp","m"],["arte-menu/ui/btn-primario.webp","m"],["arte-menu/ui/escudo.webp","m"],["arte-menu/ui/esquina.webp","m"],["arte-menu/ui/laurel.webp","m"],["arte-menu/ui/medallon-acero.webp","m"],["arte-menu/ui/medallon-oro.webp","m"],["arte-menu/ui/medallon.webp","m"],["arte-menu/ui/menu-placas-color.png","m"],["arte-menu/ui/modal.webp","m"],["arte-menu/ui/panel-juego.webp","m"],["arte-menu/ui/panel-oscuro.webp","m"],["arte-menu/ui/panel-pergamino.webp","m"],["arte-menu/ui/toast.webp","m"],["arte-menu/valle/era-0.webp","m"],["arte-menu/valle/era-1.webp","m"],["arte-menu/valle/era-2.webp","m"],["arte-menu/valle/era-3.webp","m"],["arte-menu/valle/era-4.webp","m"],["arte-menu/valle/era-5.webp","m"],["arte-menu/valle/mapa-bosque-cerrado.webp","m"],["arte-menu/valle/mapa-cazadero.webp","m"],["arte-menu/valle/mapa-costa.webp","m"],["arte-menu/valle/mapa-filon-central.webp","m"],["arte-menu/valle/mapa-praderas.webp","m"],["arte-menu/valle/mapa-valles-y-bosques.webp","m"],["arte-menu/valle/portada.webp","m"],["arte-menu/vinetas/era-0.webp","m"],["arte-menu/vinetas/era-1.webp","m"],["arte-menu/vinetas/era-2.webp","m"],["arte-menu/vinetas/era-3.webp","m"],["arte-menu/vinetas/era-4.webp","m"],["arte-menu/vinetas/era-5.webp","m"],["assets/atlas-efectos-0hnMkd8T.png","i"],["assets/bandos-CDiKWK8h.js","c"],["assets/basis_transcoder-VXdx5NbI.wasm","c"],["assets/basis_transcoder-o4Hde_L7.js","c"],["assets/cinzel-DMUuCU8H.woff2","c"],["assets/diagnostico-red-CnfMhESH.js","c"],["assets/edificio-b_000-e0-Cy4-CYgC.glb","i"],["assets/edificio-b_000-e1-DMohZkq-.glb","i"],["assets/edificio-b_000-e2-COUV_MNC.glb","i"],["assets/edificio-b_000-e3-B5UT--9R.glb","i"],["assets/edificio-b_000-e4-C7plz11q.glb","i"],["assets/edificio-b_000-e5-BWibYrZL.glb","i"],["assets/edificio-b_002-e0-2AOfb0UZ.glb","i"],["assets/edificio-b_002-e1-Bz-Q1ChM.glb","i"],["assets/edificio-b_002-e2-DJMS7YNQ.glb","i"],["assets/edificio-b_002-e3-CAhyy97E.glb","i"],["assets/edificio-b_002-e4-Dm0RxT5l.glb","i"],["assets/edificio-b_002-e5-BwHswq0I.glb","i"],["assets/edificio-b_005-e0-B6pAKU1V.glb","i"],["assets/edificio-b_010-e3-DhhTWvkn.glb","i"],["assets/edificio-b_010-e4-3Xxcy3dv.glb","i"],["assets/edificio-b_010-e5-KywZEOli.glb","i"],["assets/edificio-b_015-e0-1T_ZoTzC.glb","i"],["assets/edificio-b_015-e1-Bs67TCdM.glb","i"],["assets/edificio-b_015-e2-PRMtHRF-.glb","i"],["assets/edificio-b_015-e3-BOAjklU2.glb","i"],["assets/edificio-b_015-e4-Btz7WKWM.glb","i"],["assets/edificio-b_015-e5-DvIS5XM0.glb","i"],["assets/edificio-b_016-e0-CMWu1OlJ.glb","i"],["assets/edificio-b_016-e0-lod0-DjObQoXz.glb","i"],["assets/edificio-b_016-e1-CISx5vmI.glb","i"],["assets/edificio-b_016-e2-DxeibhGq.glb","i"],["assets/edificio-b_016-e3-CgI6q18L.glb","i"],["assets/edificio-b_016-e4-E8ZmUk7j.glb","i"],["assets/edificio-b_016-e5-CG0joJ2J.glb","i"],["assets/edificio-b_017-e0-DwgJH5Dc.glb","i"],["assets/edificio-b_017-e0-lod0-CmrXhNjC.glb","i"],["assets/edificio-b_017-e1-C-Sg07gz.glb","i"],["assets/edificio-b_017-e2-DFksJKt-.glb","i"],["assets/edificio-b_017-e3-BFgDQELc.glb","i"],["assets/edificio-b_017-e4-QVltLHtt.glb","i"],["assets/edificio-b_017-e5-CmQRkbhz.glb","i"],["assets/edificio-b_020-e0-DjZWIu4z.glb","i"],["assets/edificio-b_020-e1-BB1wlT6y.glb","i"],["assets/edificio-b_020-e2-CJYrY5Mq.glb","i"],["assets/edificio-b_020-e3-DCR8TtER.glb","i"],["assets/edificio-b_020-e4-Chi9ufxr.glb","i"],["assets/edificio-b_020-e5-BRvsYztF.glb","i"],["assets/edificio-barracks-e0-aNdkrVEK.glb","i"],["assets/edificio-barracks-e1-CEOJp1v2.glb","i"],["assets/edificio-barracks-e2-CBlNFyuL.glb","i"],["assets/edificio-barracks-e3-Duqd3KKE.glb","i"],["assets/edificio-barracks-e4-Bca5gofA.glb","i"],["assets/edificio-barracks-e5-C0cxg3bc.glb","i"],["assets/edificio-center-e0-CYRNwsWz.glb","i"],["assets/edificio-center-e1-CBwK0-VF.glb","i"],["assets/edificio-center-e2-D-5e7bq4.glb","i"],["assets/edificio-center-e3-8fbrS-u9.glb","i"],["assets/edificio-center-e4-i89mc8PH.glb","i"],["assets/edificio-center-e5-DRl0pDoY.glb","i"],["assets/edificio-dock-e0-DeQkyt6V.glb","i"],["assets/edificio-dock-e1-Dzv7AEDT.glb","i"],["assets/edificio-dock-e2-0jFfhSN-.glb","i"],["assets/edificio-dock-e3-CijWVoZ8.glb","i"],["assets/edificio-dock-e4-IBkk7Bjb.glb","i"],["assets/edificio-dock-e5-DdqEjApN.glb","i"],["assets/edificio-farm-e0-DY6BRiuf.glb","i"],["assets/edificio-farm-e1-C4IExRpI.glb","i"],["assets/edificio-farm-e2-DBXR-LbJ.glb","i"],["assets/edificio-farm-e3-D-cCMJRv.glb","i"],["assets/edificio-farm-e4-BYamnCP8.glb","i"],["assets/edificio-farm-e5-C8nEgMvz.glb","i"],["assets/edificio-forge-e0-CxRIz5PN.glb","i"],["assets/edificio-forge-e1-Dr_oY_Cv.glb","i"],["assets/edificio-forge-e2-DL5N8qQO.glb","i"],["assets/edificio-forge-e3-DtL2TiFX.glb","i"],["assets/edificio-forge-e4-jcA3axfF.glb","i"],["assets/edificio-forge-e5-Dag_Fhqj.glb","i"],["assets/edificio-house-e0-CzHEdRjt.glb","i"],["assets/edificio-house-e1-9egRxm7z.glb","i"],["assets/edificio-house-e2-B4OKqm6V.glb","i"],["assets/edificio-house-e3-U3CLAQTf.glb","i"],["assets/edificio-house-e4-WWLGX0up.glb","i"],["assets/edificio-house-e5-OlC1HerQ.glb","i"],["assets/edificio-mine-e0-DL0952Qs.glb","i"],["assets/edificio-mine-e1-B451BnB3.glb","i"],["assets/edificio-mine-e2-BcoMD8i6.glb","i"],["assets/edificio-mine-e3-BmGyoJX0.glb","i"],["assets/edificio-mine-e4-CSFIRlQv.glb","i"],["assets/edificio-mine-e5-AFaKs0DC.glb","i"],["assets/edificio-tower-e0-CET-RKdD.glb","i"],["assets/edificio-tower-e1-vLD5jX6P.glb","i"],["assets/edificio-tower-e2-wH5PYbT1.glb","i"],["assets/edificio-tower-e3-BUFmn0Qc.glb","i"],["assets/edificio-tower-e4-CdRHhpD3.glb","i"],["assets/edificio-tower-e5-BR_zE-vx.glb","i"],["assets/edificio-wall-e0-DR75R5R2.glb","i"],["assets/edificio-wall-e1-DoAwhm-F.glb","i"],["assets/edificio-wall-e2-D5qMPmHF.glb","i"],["assets/edificio-wall-e3-BzYvwcqD.glb","i"],["assets/edificio-wall-e4-BydulTcX.glb","i"],["assets/edificio-wall-e5-DaWuOpUw.glb","i"],["assets/edificio-wonder-e0-Bccv_58E.glb","i"],["assets/escena-BOBJfGxA.js","c"],["assets/escena3d-BaSDTI09.js","c"],["assets/graficos-UHoUVdti.js","c"],["assets/huella-barracks-albedo-BXxxKu2J.webp","i"],["assets/huella-barracks-normal-C4NUSf1p.webp","i"],["assets/huella-barracks-orm-CqZWFqOS.webp","i"],["assets/huella-centro-albedo-DeJf7Lvn.webp","i"],["assets/huella-centro-normal-BxmpakzR.webp","i"],["assets/huella-centro-orm-Da_A_tX_.webp","i"],["assets/huella-terreno-BoBtBpJM.js","c"],["assets/huella-terreno-Co_OsSYr.js","c"],["assets/index-6vmKVD6F.js","c"],["assets/index-CDTuuvWE.css","c"],["assets/ktx2-4S-8__zU.js","c"],["assets/ktx2-e3Aqb4pw.js","c"],["assets/medidor-mvHodLRS.js","c"],["assets/modelos-BWxolq0k.js","c"],["assets/modelos-CA0xzmxr.js","c"],["assets/nodo-berry-meshy-DVPJo_KG.glb","i"],["assets/nodo-farm-e0-CN_yy-nJ.glb","i"],["assets/nodo-farm-e1-Ala9OP5x.glb","i"],["assets/nodo-farm-e2-Cvfwobak.glb","i"],["assets/nodo-farm-e3-CQ0KmaV9.glb","i"],["assets/nodo-farm-e4-CFMI32Ab.glb","i"],["assets/nodo-farm-e5-BtCNKTrt.glb","i"],["assets/nodo-gold-meshy-BeS5jEyW.glb","i"],["assets/nodo-iron-meshy-BOIZB3Vf.glb","i"],["assets/nodo-rock-meshy-BKy4DpXl.glb","i"],["assets/nodo-tree-birch-aom-CJw4OzyJ.glb","i"],["assets/nodo-tree-oak-aom-BXA-sKMb.glb","i"],["assets/nodo-tree-olive-aom-BhaneXvu.glb","i"],["assets/nodo-tree-pine-aom-Bk8-eJaI.glb","i"],["assets/perf-B60vImuq.js","c"],["assets/pieza-corner-in-wall-e0-DDlXkoPK.glb","i"],["assets/pieza-corner-in-wall-e1-C5sTWA0g.glb","i"],["assets/pieza-corner-in-wall-e2-DChXC7uF.glb","i"],["assets/pieza-corner-in-wall-e3-DS0TUSL1.glb","i"],["assets/pieza-corner-in-wall-e4-qn5tC1mN.glb","i"],["assets/pieza-corner-in-wall-e5-BD5bOtwZ.glb","i"],["assets/pieza-end-wall-e0-DfYKKHXz.glb","i"],["assets/pieza-end-wall-e1-pKBk4xD2.glb","i"],["assets/pieza-end-wall-e2-Bw_e-ZOy.glb","i"],["assets/pieza-end-wall-e3-BJZGuQJJ.glb","i"],["assets/pieza-end-wall-e4-Cxs2NeB_.glb","i"],["assets/pieza-end-wall-e5-BpgZMJA2.glb","i"],["assets/pieza-gate-wall-e0-D4aR29RM.glb","i"],["assets/pieza-gate-wall-e1-Di1aGbMH.glb","i"],["assets/pieza-gate-wall-e2-CLm4xOIM.glb","i"],["assets/pieza-gate-wall-e3-BY4PEELU.glb","i"],["assets/pieza-gate-wall-e4-t8x4NtLL.glb","i"],["assets/pieza-gate-wall-e5-D0NgDoM0.glb","i"],["assets/pieza-junction-wall-e0-DMP8mzGn.glb","i"],["assets/pieza-junction-wall-e1-CDoC_Xbm.glb","i"],["assets/pieza-junction-wall-e2-B_X5CSVa.glb","i"],["assets/pieza-junction-wall-e3-CgFvnKUL.glb","i"],["assets/pieza-junction-wall-e4-BteCjNQF.glb","i"],["assets/pieza-junction-wall-e5-CkLXTl-h.glb","i"],["assets/pieza-villager-arrow-VNp1BRjC.glb","i"],["assets/pieza-villager-axe-PiKKTt85.glb","i"],["assets/pieza-villager-bow-psyk5Ged.glb","i"],["assets/pieza-villager-firearm-e3-ChbYdeNU.glb","i"],["assets/pieza-villager-firearm-e4-BOchMqqJ.glb","i"],["assets/pieza-villager-firearm-e5-H_2Ghm_Y.glb","i"],["assets/pieza-villager-load-food-BCXemDKN.glb","i"],["assets/pieza-villager-load-gold-Bj7UPvB5.glb","i"],["assets/pieza-villager-load-iron-qZeK1tGJ.glb","i"],["assets/pieza-villager-load-stone-CEapSfCZ.glb","i"],["assets/pieza-villager-load-wood-DjaTkd9v.glb","i"],["assets/pieza-villager-pick-GaAGWYkK.glb","i"],["assets/pieza-villager-seeds-BH32-sdn.glb","i"],["assets/pieza-villager-spear-BQbKvqyH.glb","i"],["assets/pieza-villager-watering-can-jPQ4P-5d.glb","i"],["assets/renderer-CBkfFTrc.js","c"],["assets/renderer-DvdzVx6v.js","c"],["assets/sesion-CQVBzPke.js","c"],["assets/source-sans-3-Bo_j9asI.woff2","c"],["assets/suelo-albedo-MuwpzDsQ.ktx2","i"],["assets/suelo-arena-albedo-B-asDZ1E.webp","i"],["assets/suelo-arena-arm-6XP_uDAi.webp","i"],["assets/suelo-arena-normal-Bub51DHv.webp","i"],["assets/suelo-arm-DZro1Bgd.ktx2","i"],["assets/suelo-asfalto-detalle-BvYncqiF.webp","i"],["assets/suelo-bosque-albedo-mR1YCI2N.webp","i"],["assets/suelo-bosque-arm-DN0WQWjI.webp","i"],["assets/suelo-bosque-normal-DYi_Mq6Q.webp","i"],["assets/suelo-empedrado-albedo-DADkGjgt.webp","i"],["assets/suelo-empedrado-arm-t9eizq2I.webp","i"],["assets/suelo-empedrado-normal-H3-eeDig.webp","i"],["assets/suelo-hierba-seca-albedo-q6QiGbR4.webp","i"],["assets/suelo-hierba-seca-arm-TweiNtma.webp","i"],["assets/suelo-hierba-seca-normal-Cla8sTgr.webp","i"],["assets/suelo-hierba-viva-albedo-sM7toAhy.webp","i"],["assets/suelo-hierba-viva-arm-CZ9GZKpl.webp","i"],["assets/suelo-hierba-viva-normal-hXPvFMW5.webp","i"],["assets/suelo-normal-CHppHcM_.ktx2","i"],["assets/suelo-pedregal-albedo-CRiQPGHV.webp","i"],["assets/suelo-pedregal-arm-CpPzLYtN.webp","i"],["assets/suelo-pedregal-normal-D5Vf0GeW.webp","i"],["assets/suelo-senda-albedo-Dq88HexL.webp","i"],["assets/suelo-senda-arm--Op0t16c.webp","i"],["assets/suelo-senda-normal-BuWNMmwo.webp","i"],["assets/terreno-hierba-albedo-CyOYMErj.ktx2","i"],["assets/terreno-hierba-albedo-Dv4RV0IV.webp","i"],["assets/terreno-hierba-arm-Cbpw0VcL.ktx2","i"],["assets/terreno-hierba-arm-DkvxPQNB.webp","i"],["assets/terreno-hierba-normal-C38HngiY.webp","i"],["assets/terreno-hierba-normal-Vmki8r_4.ktx2","i"],["assets/terreno-roca-albedo-Bb_7aG3H.ktx2","i"],["assets/terreno-roca-albedo-z8EP1_fB.webp","i"],["assets/terreno-roca-arm-BdEPm477.webp","i"],["assets/terreno-roca-arm-DH_UhY2i.ktx2","i"],["assets/terreno-roca-normal-DvL6ub7v.ktx2","i"],["assets/terreno-roca-normal-dl96l2fq.webp","i"],["assets/terreno-tierra-albedo-CRQPjPvS.ktx2","i"],["assets/terreno-tierra-albedo-Dv1xPEbp.webp","i"],["assets/terreno-tierra-arm-C2I0A-LY.webp","i"],["assets/terreno-tierra-arm-OUr12ZDx.ktx2","i"],["assets/terreno-tierra-normal-CbRt7JaI.webp","i"],["assets/terreno-tierra-normal-Do6z8IsU.ktx2","i"],["assets/texturas-terreno-C6jOjA3d.js","c"],["assets/texturas-terreno-SEBlUA44.js","c"],["assets/three.core-DMMndQfQ.js","c"],["assets/unidad-barco_ligero-e0-CgoATjN5.glb","i"],["assets/unidad-barco_ligero-e1-C2VP3bk6.glb","i"],["assets/unidad-barco_ligero-e2-B8AnE7Lk.glb","i"],["assets/unidad-barco_ligero-e3-BAbsLsGB.glb","i"],["assets/unidad-barco_ligero-e4-BlJZv-RP.glb","i"],["assets/unidad-barco_ligero-e5-BdH68Rm0.glb","i"],["assets/unidad-barco_pesado-e1-C7g670HO.glb","i"],["assets/unidad-barco_pesado-e2-B_fGfY65.glb","i"],["assets/unidad-barco_pesado-e3-Dfg0AKVw.glb","i"],["assets/unidad-barco_pesado-e4-6wvvVj5Q.glb","i"],["assets/unidad-barco_pesado-e5-Cj6kA1iJ.glb","i"],["assets/unidad-familia-cavalry-e1-D4erzWTu.glb","i"],["assets/unidad-familia-religion-e0-BoRt152g.glb","i"],["assets/unidad-familia-scout-e0-BO-M_Iim.glb","i"],["assets/unidad-familia-siege-e1-CJ9x5imA.glb","i"],["assets/unidad-familia-strategist-hero-e1-DbGRa9Wp.glb","i"],["assets/unidad-familia-warrior-hero-e1-C7ZkeDHn.glb","i"],["assets/unidad-melee-e0-Ll4plrMk.glb","i"],["assets/unidad-melee-e1-DJGfYCtk.glb","i"],["assets/unidad-melee-e2-CWFRuB8j.glb","i"],["assets/unidad-melee-e3-CukSp8FB.glb","i"],["assets/unidad-melee-e4-eOV97dhx.glb","i"],["assets/unidad-melee-e5-ie35MJzf.glb","i"],["assets/unidad-pesquero-e0-DBYS3Lg3.glb","i"],["assets/unidad-pesquero-e1-BFOyJ9-4.glb","i"],["assets/unidad-pesquero-e2-BsbfM7Wa.glb","i"],["assets/unidad-pesquero-e3-D4Aoxp_k.glb","i"],["assets/unidad-pesquero-e4-DUeupIPX.glb","i"],["assets/unidad-pesquero-e5-CIWPaPJJ.glb","i"],["assets/unidad-ranged-e0-Ey8SkHFd.glb","i"],["assets/unidad-ranged-e1-BIMyiFZi.glb","i"],["assets/unidad-ranged-e2-CmhX88wV.glb","i"],["assets/unidad-ranged-e3-DuB3njMm.glb","i"],["assets/unidad-ranged-e4-D_XAHxVx.glb","i"],["assets/unidad-ranged-e5-lE5byzdo.glb","i"],["assets/unidad-transporte-e0-uNzWZjSP.glb","i"],["assets/unidad-transporte-e1-Bz5WoYQ9.glb","i"],["assets/unidad-transporte-e2-BC55pDWA.glb","i"],["assets/unidad-transporte-e3-BPOb18-o.glb","i"],["assets/unidad-transporte-e4-CvF0xAte.glb","i"],["assets/unidad-transporte-e5-aU6ip6u2.glb","i"],["assets/unidad-villager-e0-B5kmCbXZ.glb","i"],["assets/unidad-villager-e0-consolidado-B6i5wO7b.glb","i"],["assets/unidad-villager-e1-HydJVVCb.glb","i"],["assets/unidad-villager-e2-bd_JSi06.glb","i"],["assets/unidad-villager-e3-BeV6QrV7.glb","i"],["assets/unidad-villager-e4-3s4yQsXk.glb","i"],["assets/unidad-villager-e5-C4WRXI1l.glb","i"],["audio/alarma-ataque.mp3","m"],["audio/aldeano-voz-1.mp3","m"],["audio/aldeano-voz-2.mp3","m"],["audio/aldeano-voz-3.mp3","m"],["audio/alerta-ataque.mp3","m"],["audio/alerta-centro.mp3","m"],["audio/ametralladora-1.mp3","m"],["audio/ametralladora-2.mp3","m"],["audio/animal-cae.mp3","m"],["audio/arbol-cae.mp3","m"],["audio/asedio-1.mp3","m"],["audio/asedio-2.mp3","m"],["audio/asedio-3.mp3","m"],["audio/caida-1.mp3","m"],["audio/caida-2.mp3","m"],["audio/canon-1.mp3","m"],["audio/canon-2.mp3","m"],["audio/canon-3.mp3","m"],["audio/catapulta-1.mp3","m"],["audio/catapulta-2.mp3","m"],["audio/caza-golpe-1.mp3","m"],["audio/caza-golpe-2.mp3","m"],["audio/chillido-jabali.mp3","m"],["audio/combate-1.mp3","m"],["audio/combate-2.mp3","m"],["audio/combate-3.mp3","m"],["audio/combate-4.mp3","m"],["audio/cuerno-ataque.mp3","m"],["audio/cuerno-tregua.mp3","m"],["audio/cura-1.mp3","m"],["audio/cura-2.mp3","m"],["audio/derrota.mp3","m"],["audio/derrumbe-1.mp3","m"],["audio/derrumbe-2.mp3","m"],["audio/derrumbe-3.mp3","m"],["audio/derrumbe-capa.mp3","m"],["audio/despiece-1.mp3","m"],["audio/despiece-2.mp3","m"],["audio/disparo-1.mp3","m"],["audio/disparo-2.mp3","m"],["audio/disparo-3.mp3","m"],["audio/entrega-1.mp3","m"],["audio/entrega-2.mp3","m"],["audio/epoca-acento-2.mp3","m"],["audio/epoca-acento-3.mp3","m"],["audio/epoca-acento-4.mp3","m"],["audio/epoca-acento-5.mp3","m"],["audio/epoca-acento-6.mp3","m"],["audio/epoca-clic.mp3","m"],["audio/epoca-final.mp3","m"],["audio/epoca-golpe.mp3","m"],["audio/epoca-motivo.mp3","m"],["audio/error-1.mp3","m"],["audio/error-2.mp3","m"],["audio/escudo-andino.mp3","m"],["audio/escudo-celta.mp3","m"],["audio/escudo-egipto.mp3","m"],["audio/escudo-franco.mp3","m"],["audio/escudo-maurya.mp3","m"],["audio/escudo-mesopotamia.mp3","m"],["audio/escudo-vascos.mp3","m"],["audio/escudo-yamato.mp3","m"],["audio/espadas-1.mp3","m"],["audio/espadas-2.mp3","m"],["audio/espadas-3.mp3","m"],["audio/estacas-1.mp3","m"],["audio/estacas-2.mp3","m"],["audio/flecha-1.mp3","m"],["audio/flecha-2.mp3","m"],["audio/flecha-3.mp3","m"],["audio/golpe-madera-1.mp3","m"],["audio/golpe-madera-2.mp3","m"],["audio/golpe-madera-3.mp3","m"],["audio/grune-jabali.mp3","m"],["audio/grune-lobo.mp3","m"],["audio/honda-1.mp3","m"],["audio/honda-2.mp3","m"],["audio/huida-1.mp3","m"],["audio/huida-2.mp3","m"],["audio/listo.mp3","m"],["audio/moneda-cae.mp3","m"],["audio/monedas-1.mp3","m"],["audio/monedas-2.mp3","m"],["audio/musica-antiguedad.mp3","m"],["audio/musica-industrial.mp3","m"],["audio/musica-medievo.mp3","m"],["audio/musica-menu.mp3","m"],["audio/musica-moderna.mp3","m"],["audio/musica-polvora.mp3","m"],["audio/musica-prehistoria.mp3","m"],["audio/obra-hacha-1.mp3","m"],["audio/obra-hacha-2.mp3","m"],["audio/obra-hacha-3.mp3","m"],["audio/obra-martillo-1.mp3","m"],["audio/obra-martillo-2.mp3","m"],["audio/obra-martillo-3.mp3","m"],["audio/obra-taladro-1.mp3","m"],["audio/obra-taladro-2.mp3","m"],["audio/orden-1.mp3","m"],["audio/orden-2.mp3","m"],["audio/orden-3.mp3","m"],["audio/pagina-1.mp3","m"],["audio/pagina-2.mp3","m"],["audio/pasos-1.mp3","m"],["audio/pasos-2.mp3","m"],["audio/puerta-1.mp3","m"],["audio/puerta-2.mp3","m"],["audio/rebato.mp3","m"],["audio/recoge-bayas-1.mp3","m"],["audio/recoge-bayas-2.mp3","m"],["audio/recoge-bayas-3.mp3","m"],["audio/recoge-campo-1.mp3","m"],["audio/recoge-campo-2.mp3","m"],["audio/recoge-madera-1.mp3","m"],["audio/recoge-madera-2.mp3","m"],["audio/recoge-madera-3.mp3","m"],["audio/recoge-piedra-1.mp3","m"],["audio/recoge-piedra-2.mp3","m"],["audio/recoge-piedra-3.mp3","m"],["audio/roca-rompe.mp3","m"],["audio/seleccion-1.mp3","m"],["audio/seleccion-2.mp3","m"],["audio/seleccion-3.mp3","m"],["audio/soldado-1.mp3","m"],["audio/soldado-2.mp3","m"],["audio/soldado-3.mp3","m"],["audio/tanque-1.mp3","m"],["audio/tanque-2.mp3","m"],["audio/toca-arqueria-1.mp3","m"],["audio/toca-arqueria-2.mp3","m"],["audio/toca-asedio-1.mp3","m"],["audio/toca-asedio-2.mp3","m"],["audio/toca-biblioteca-1.mp3","m"],["audio/toca-biblioteca-2.mp3","m"],["audio/toca-campana-1.mp3","m"],["audio/toca-campana-2.mp3","m"],["audio/toca-casa-1.mp3","m"],["audio/toca-casa-2.mp3","m"],["audio/toca-ciberlab-1.mp3","m"],["audio/toca-ciberlab-2.mp3","m"],["audio/toca-cuartel-1.mp3","m"],["audio/toca-cuartel-2.mp3","m"],["audio/toca-establo-1.mp3","m"],["audio/toca-establo-2.mp3","m"],["audio/toca-fabrica-1.mp3","m"],["audio/toca-fabrica-2.mp3","m"],["audio/toca-faro-1.mp3","m"],["audio/toca-faro-2.mp3","m"],["audio/toca-fundicion-1.mp3","m"],["audio/toca-fundicion-2.mp3","m"],["audio/toca-fusil-1.mp3","m"],["audio/toca-fusil-2.mp3","m"],["audio/toca-hospital-1.mp3","m"],["audio/toca-hospital-2.mp3","m"],["audio/toca-mina-1.mp3","m"],["audio/toca-mina-2.mp3","m"],["audio/toca-molino-1.mp3","m"],["audio/toca-molino-2.mp3","m"],["audio/toca-piedra-1.mp3","m"],["audio/toca-piedra-2.mp3","m"],["audio/toca-templo-1.mp3","m"],["audio/toca-templo-2.mp3","m"],["audio/victoria-1.mp3","m"],["audio/victoria-2.mp3","m"],["audio/voz-ciervo.mp3","m"],["audio/voz-jabali.mp3","m"],["audio/voz-lobo.mp3","m"],["audio/voz-oveja-1.mp3","m"],["audio/voz-oveja-2.mp3","m"],["favicon-32.png","m"],["icono-180.png","m"],["icono-192.png","m"],["icono-512-maskable.png","m"],["icono-512.png","m"],["index.html","x"],["manifest.webmanifest","x"],["splash/torre.webp","m"],["verificacion/banco-memoria-ios.html","m"]];

const CACHE = "edades-cache-1";
const META = "edades-meta-1";
const CLAVE_META = "meta.json";
const PLAZO_RED_MS = 3000;
const PARALELO = 4;

const RAIZ = new URL("./", self.location.href).href;
const INDICE = RAIZ + "index.html";
const abs = (ruta) => RAIZ + ruta;
const esIndice = (ruta) => ruta === "index.html";

let completando = null;

async function bajar(cache, ruta) {
  const res = await fetch(new Request(abs(ruta), { cache: "reload" }));
  if (!res.ok) throw new Error(`${ruta}: ${res.status}`);
  await cache.put(abs(ruta), res);
}

async function leerMeta() {
  try {
    const meta = await caches.open(META);
    const r = await meta.match(CLAVE_META);
    if (r) return await r.json();
  } catch { /* sin meta: primera instalación */ }
  return { actual: [], anterior: [] };
}

/** De `entradas`, las que hay que bajar: las que no están guardadas (y, con `siempre`, las mutables). */
async function faltan(cache, entradas, { siempre = false } = {}) {
  const hechas = new Set((await cache.keys()).map((r) => r.url));
  return entradas.filter(([ruta, clase]) => (siempre && clase === "x") || !hechas.has(abs(ruta)));
}

async function conPool(trabajos, n, fn) {
  let i = 0;
  const hilo = async () => { while (i < trabajos.length) { const t = trabajos[i++]; await fn(t); } };
  await Promise.all(Array.from({ length: Math.min(n, trabajos.length) }, hilo));
}

/** Baja lo que falta de lo NO crítico. Idempotente y sin solaparse consigo misma. */
function completa() {
  if (completando) return completando;
  completando = (async () => {
    const cache = await caches.open(CACHE);
    const pendientes = await faltan(cache, LISTA.filter(([, c]) => c === "i" || c === "m"));
    // Se mira otra vez justo antes de bajar: el propio juego pudo traerlo mientras tanto (pasa por `fetch` y se guarda).
    await conPool(pendientes, PARALELO, async ([ruta]) => {
      try { if (!(await cache.match(abs(ruta)))) await bajar(cache, ruta); } catch { /* la próxima vez */ }
    });
  })().finally(() => { completando = null; });
  return completando;
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const criticos = await faltan(cache, LISTA.filter(([, c]) => c === "c" || c === "x"), { siempre: true });
    // Un crítico que falla aborta la instalación: mejor seguir con la versión vieja que activar una cojeando.
    await Promise.all(criticos.map(([ruta]) => bajar(cache, ruta)));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const meta = await caches.open(META);
    const previa = await leerMeta();
    const actual = LISTA.map(([ruta]) => abs(ruta));
    // Dos generaciones: la nueva y la que había. Lo anterior a eso se borra.
    const mantener = new Set([...actual, ...(previa.actual ?? [])]);
    const cache = await caches.open(CACHE);
    for (const req of await cache.keys()) if (!mantener.has(req.url)) await cache.delete(req);
    for (const nombre of await caches.keys()) if (nombre.startsWith("edades-") && nombre !== CACHE && nombre !== META) await caches.delete(nombre);
    await meta.put(CLAVE_META, new Response(JSON.stringify({ version: VERSION, actual, anterior: previa.actual ?? [] })));
    await self.clients.claim();
    completa(); // sin esperar: que el resto se baje mientras se juega
  })());
});

self.addEventListener("message", (e) => {
  if (e.data === "completa") e.waitUntil(completa());
});

const dejaPasar = (req, url) =>
  req.method !== "GET" || url.origin !== self.location.origin || !url.href.startsWith(RAIZ) || url.href === RAIZ + "sw.js" ||
  url.searchParams.get("sw") === "0"; // el interruptor de socorro pasa por la red y no recrea la caché

async function navegacion(e) {
  const cache = await caches.open(CACHE);
  const red = fetch(e.request, { cache: "no-cache" }).then(async (res) => {
    if (res.ok && (new URL(e.request.url).href === RAIZ || new URL(e.request.url).pathname.endsWith("/index.html"))) await cache.put(INDICE, res.clone());
    return res;
  });
  e.waitUntil(red.catch(() => {}));
  const plazo = new Promise((_, no) => setTimeout(() => no(new Error("plazo")), PLAZO_RED_MS));
  try { return await Promise.race([red, plazo]); }
  catch {
    const guardado = await cache.match(INDICE);
    if (guardado) return guardado;
    return red; // sin copia: lo que diga la red
  }
}

function recorta(res, cabecera) {
  const m = /^bytes=(\d*)-(\d*)$/.exec(cabecera ?? "");
  if (!m) return null;
  return res.arrayBuffer().then((buf) => {
    const total = buf.byteLength;
    let ini = m[1] === "" ? Math.max(0, total - Number(m[2])) : Number(m[1]);
    let fin = m[1] === "" || m[2] === "" ? total - 1 : Math.min(Number(m[2]), total - 1);
    if (ini > fin || ini >= total) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } });
    return new Response(buf.slice(ini, fin + 1), {
      status: 206,
      headers: { "Content-Type": res.headers.get("Content-Type") ?? "application/octet-stream", "Content-Range": `bytes ${ini}-${fin}/${total}`, "Content-Length": String(fin - ini + 1) },
    });
  });
}

async function deCache(e, { revalida }) {
  const cache = await caches.open(CACHE);
  const url = e.request.url;
  const guardado = await cache.match(url);
  const traer = async () => {
    // Sin la cabecera Range: se guarda el fichero ENTERO y se recorta al responder.
    const res = await fetch(url);
    if (res.ok && res.status === 200) await cache.put(url, res.clone());
    return res;
  };
  let res = guardado;
  if (guardado && revalida) e.waitUntil(traer().catch(() => {}));
  if (!res) res = await traer();
  const rango = e.request.headers.get("range");
  if (rango && res.status === 200) return (await recorta(res.clone(), rango)) ?? res;
  return res;
}

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (dejaPasar(e.request, url)) return;
  if (e.request.mode === "navigate") return e.respondWith(navegacion(e));
  // Imágenes CON red: las atiende el navegador, no el service worker. El HUD recrea sus iconos
  // (<img>) a cada cambio de la barra, y una imagen que pasa por el service worker llega de forma
  // asíncrona: WebKit (iPhone) la pinta en blanco un fotograma y toda la barra parpadea (Eneko,
  // 8-dic, solo con el service worker puesto; con ?sw=0 no). Sin red sí salen de la caché guardada.
  if (e.request.destination === "image" && self.navigator?.onLine !== false) return;
  const ruta = url.href.slice(RAIZ.length);
  // Inmutable = lo que la lista marca así (assets/ con hash) → caché primero y sin revalidar.
  const inmutable = LISTA.some(([r, c]) => r === ruta && (c === "c" || c === "i")) || /^assets\/.+-[\w-]{8}\.\w+$/.test(ruta);
  e.respondWith(deCache(e, { revalida: !inmutable }));
});
