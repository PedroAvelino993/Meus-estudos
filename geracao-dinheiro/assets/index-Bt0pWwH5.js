(function(){const t=document.createElement("link").relList;if(t&&t.supports&&t.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))n(a);new MutationObserver(a=>{for(const s of a)if(s.type==="childList")for(const r of s.addedNodes)r.tagName==="LINK"&&r.rel==="modulepreload"&&n(r)}).observe(document,{childList:!0,subtree:!0});function o(a){const s={};return a.integrity&&(s.integrity=a.integrity),a.referrerPolicy&&(s.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?s.credentials="include":a.crossOrigin==="anonymous"?s.credentials="omit":s.credentials="same-origin",s}function n(a){if(a.ep)return;a.ep=!0;const s=o(a);fetch(a.href,s)}})();function Bg(e){return e&&e.__esModule&&Object.prototype.hasOwnProperty.call(e,"default")?e.default:e}var Lm={exports:{}},Us={},Om={exports:{}},L={};/**
 * @license React
 * react.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var ma=Symbol.for("react.element"),Ug=Symbol.for("react.portal"),$g=Symbol.for("react.fragment"),Wg=Symbol.for("react.strict_mode"),Gg=Symbol.for("react.profiler"),Hg=Symbol.for("react.provider"),Kg=Symbol.for("react.context"),Qg=Symbol.for("react.forward_ref"),Yg=Symbol.for("react.suspense"),Xg=Symbol.for("react.memo"),Zg=Symbol.for("react.lazy"),Zu=Symbol.iterator;function Jg(e){return e===null||typeof e!="object"?null:(e=Zu&&e[Zu]||e["@@iterator"],typeof e=="function"?e:null)}var Vm={isMounted:function(){return!1},enqueueForceUpdate:function(){},enqueueReplaceState:function(){},enqueueSetState:function(){}},Im=Object.assign,_m={};function ln(e,t,o){this.props=e,this.context=t,this.refs=_m,this.updater=o||Vm}ln.prototype.isReactComponent={};ln.prototype.setState=function(e,t){if(typeof e!="object"&&typeof e!="function"&&e!=null)throw Error("setState(...): takes an object of state variables to update or a function which returns an object of state variables.");this.updater.enqueueSetState(this,e,t,"setState")};ln.prototype.forceUpdate=function(e){this.updater.enqueueForceUpdate(this,e,"forceUpdate")};function Fm(){}Fm.prototype=ln.prototype;function xl(e,t,o){this.props=e,this.context=t,this.refs=_m,this.updater=o||Vm}var wl=xl.prototype=new Fm;wl.constructor=xl;Im(wl,ln.prototype);wl.isPureReactComponent=!0;var Ju=Array.isArray,Bm=Object.prototype.hasOwnProperty,bl={current:null},Um={key:!0,ref:!0,__self:!0,__source:!0};function $m(e,t,o){var n,a={},s=null,r=null;if(t!=null)for(n in t.ref!==void 0&&(r=t.ref),t.key!==void 0&&(s=""+t.key),t)Bm.call(t,n)&&!Um.hasOwnProperty(n)&&(a[n]=t[n]);var i=arguments.length-2;if(i===1)a.children=o;else if(1<i){for(var l=Array(i),u=0;u<i;u++)l[u]=arguments[u+2];a.children=l}if(e&&e.defaultProps)for(n in i=e.defaultProps,i)a[n]===void 0&&(a[n]=i[n]);return{$$typeof:ma,type:e,key:s,ref:r,props:a,_owner:bl.current}}function ev(e,t){return{$$typeof:ma,type:e.type,key:t,ref:e.ref,props:e.props,_owner:e._owner}}function kl(e){return typeof e=="object"&&e!==null&&e.$$typeof===ma}function tv(e){var t={"=":"=0",":":"=2"};return"$"+e.replace(/[=:]/g,function(o){return t[o]})}var ec=/\/+/g;function gr(e,t){return typeof e=="object"&&e!==null&&e.key!=null?tv(""+e.key):t.toString(36)}function Ga(e,t,o,n,a){var s=typeof e;(s==="undefined"||s==="boolean")&&(e=null);var r=!1;if(e===null)r=!0;else switch(s){case"string":case"number":r=!0;break;case"object":switch(e.$$typeof){case ma:case Ug:r=!0}}if(r)return r=e,a=a(r),e=n===""?"."+gr(r,0):n,Ju(a)?(o="",e!=null&&(o=e.replace(ec,"$&/")+"/"),Ga(a,t,o,"",function(u){return u})):a!=null&&(kl(a)&&(a=ev(a,o+(!a.key||r&&r.key===a.key?"":(""+a.key).replace(ec,"$&/")+"/")+e)),t.push(a)),1;if(r=0,n=n===""?".":n+":",Ju(e))for(var i=0;i<e.length;i++){s=e[i];var l=n+gr(s,i);r+=Ga(s,t,o,l,a)}else if(l=Jg(e),typeof l=="function")for(e=l.call(e),i=0;!(s=e.next()).done;)s=s.value,l=n+gr(s,i++),r+=Ga(s,t,o,l,a);else if(s==="object")throw t=String(e),Error("Objects are not valid as a React child (found: "+(t==="[object Object]"?"object with keys {"+Object.keys(e).join(", ")+"}":t)+"). If you meant to render a collection of children, use an array instead.");return r}function Sa(e,t,o){if(e==null)return e;var n=[],a=0;return Ga(e,n,"","",function(s){return t.call(o,s,a++)}),n}function ov(e){if(e._status===-1){var t=e._result;t=t(),t.then(function(o){(e._status===0||e._status===-1)&&(e._status=1,e._result=o)},function(o){(e._status===0||e._status===-1)&&(e._status=2,e._result=o)}),e._status===-1&&(e._status=0,e._result=t)}if(e._status===1)return e._result.default;throw e._result}var Se={current:null},Ha={transition:null},nv={ReactCurrentDispatcher:Se,ReactCurrentBatchConfig:Ha,ReactCurrentOwner:bl};function Wm(){throw Error("act(...) is not supported in production builds of React.")}L.Children={map:Sa,forEach:function(e,t,o){Sa(e,function(){t.apply(this,arguments)},o)},count:function(e){var t=0;return Sa(e,function(){t++}),t},toArray:function(e){return Sa(e,function(t){return t})||[]},only:function(e){if(!kl(e))throw Error("React.Children.only expected to receive a single React element child.");return e}};L.Component=ln;L.Fragment=$g;L.Profiler=Gg;L.PureComponent=xl;L.StrictMode=Wg;L.Suspense=Yg;L.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=nv;L.act=Wm;L.cloneElement=function(e,t,o){if(e==null)throw Error("React.cloneElement(...): The argument must be a React element, but you passed "+e+".");var n=Im({},e.props),a=e.key,s=e.ref,r=e._owner;if(t!=null){if(t.ref!==void 0&&(s=t.ref,r=bl.current),t.key!==void 0&&(a=""+t.key),e.type&&e.type.defaultProps)var i=e.type.defaultProps;for(l in t)Bm.call(t,l)&&!Um.hasOwnProperty(l)&&(n[l]=t[l]===void 0&&i!==void 0?i[l]:t[l])}var l=arguments.length-2;if(l===1)n.children=o;else if(1<l){i=Array(l);for(var u=0;u<l;u++)i[u]=arguments[u+2];n.children=i}return{$$typeof:ma,type:e.type,key:a,ref:s,props:n,_owner:r}};L.createContext=function(e){return e={$$typeof:Kg,_currentValue:e,_currentValue2:e,_threadCount:0,Provider:null,Consumer:null,_defaultValue:null,_globalName:null},e.Provider={$$typeof:Hg,_context:e},e.Consumer=e};L.createElement=$m;L.createFactory=function(e){var t=$m.bind(null,e);return t.type=e,t};L.createRef=function(){return{current:null}};L.forwardRef=function(e){return{$$typeof:Qg,render:e}};L.isValidElement=kl;L.lazy=function(e){return{$$typeof:Zg,_payload:{_status:-1,_result:e},_init:ov}};L.memo=function(e,t){return{$$typeof:Xg,type:e,compare:t===void 0?null:t}};L.startTransition=function(e){var t=Ha.transition;Ha.transition={};try{e()}finally{Ha.transition=t}};L.unstable_act=Wm;L.useCallback=function(e,t){return Se.current.useCallback(e,t)};L.useContext=function(e){return Se.current.useContext(e)};L.useDebugValue=function(){};L.useDeferredValue=function(e){return Se.current.useDeferredValue(e)};L.useEffect=function(e,t){return Se.current.useEffect(e,t)};L.useId=function(){return Se.current.useId()};L.useImperativeHandle=function(e,t,o){return Se.current.useImperativeHandle(e,t,o)};L.useInsertionEffect=function(e,t){return Se.current.useInsertionEffect(e,t)};L.useLayoutEffect=function(e,t){return Se.current.useLayoutEffect(e,t)};L.useMemo=function(e,t){return Se.current.useMemo(e,t)};L.useReducer=function(e,t,o){return Se.current.useReducer(e,t,o)};L.useRef=function(e){return Se.current.useRef(e)};L.useState=function(e){return Se.current.useState(e)};L.useSyncExternalStore=function(e,t,o){return Se.current.useSyncExternalStore(e,t,o)};L.useTransition=function(){return Se.current.useTransition()};L.version="18.3.1";Om.exports=L;var C=Om.exports;const av=Bg(C);/**
 * @license React
 * react-jsx-runtime.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var sv=C,rv=Symbol.for("react.element"),iv=Symbol.for("react.fragment"),lv=Object.prototype.hasOwnProperty,uv=sv.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED.ReactCurrentOwner,cv={key:!0,ref:!0,__self:!0,__source:!0};function Gm(e,t,o){var n,a={},s=null,r=null;o!==void 0&&(s=""+o),t.key!==void 0&&(s=""+t.key),t.ref!==void 0&&(r=t.ref);for(n in t)lv.call(t,n)&&!cv.hasOwnProperty(n)&&(a[n]=t[n]);if(e&&e.defaultProps)for(n in t=e.defaultProps,t)a[n]===void 0&&(a[n]=t[n]);return{$$typeof:rv,type:e,key:s,ref:r,props:a,_owner:uv.current}}Us.Fragment=iv;Us.jsx=Gm;Us.jsxs=Gm;Lm.exports=Us;var c=Lm.exports,si={},Hm={exports:{}},Le={},Km={exports:{}},Qm={};/**
 * @license React
 * scheduler.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */(function(e){function t(E,N){var D=E.length;E.push(N);e:for(;0<D;){var W=D-1>>>1,ee=E[W];if(0<a(ee,N))E[W]=N,E[D]=ee,D=W;else break e}}function o(E){return E.length===0?null:E[0]}function n(E){if(E.length===0)return null;var N=E[0],D=E.pop();if(D!==N){E[0]=D;e:for(var W=0,ee=E.length,oo=ee>>>1;W<oo;){var ot=2*(W+1)-1,pn=E[ot],no=ot+1,Ca=E[no];if(0>a(pn,D))no<ee&&0>a(Ca,pn)?(E[W]=Ca,E[no]=D,W=no):(E[W]=pn,E[ot]=D,W=ot);else if(no<ee&&0>a(Ca,D))E[W]=Ca,E[no]=D,W=no;else break e}}return N}function a(E,N){var D=E.sortIndex-N.sortIndex;return D!==0?D:E.id-N.id}if(typeof performance=="object"&&typeof performance.now=="function"){var s=performance;e.unstable_now=function(){return s.now()}}else{var r=Date,i=r.now();e.unstable_now=function(){return r.now()-i}}var l=[],u=[],d=1,p=null,m=3,v=!1,x=!1,y=!1,b=typeof setTimeout=="function"?setTimeout:null,h=typeof clearTimeout=="function"?clearTimeout:null,f=typeof setImmediate<"u"?setImmediate:null;typeof navigator<"u"&&navigator.scheduling!==void 0&&navigator.scheduling.isInputPending!==void 0&&navigator.scheduling.isInputPending.bind(navigator.scheduling);function g(E){for(var N=o(u);N!==null;){if(N.callback===null)n(u);else if(N.startTime<=E)n(u),N.sortIndex=N.expirationTime,t(l,N);else break;N=o(u)}}function w(E){if(y=!1,g(E),!x)if(o(l)!==null)x=!0,to(k);else{var N=o(u);N!==null&&X(w,N.startTime-E)}}function k(E,N){x=!1,y&&(y=!1,h(P),P=-1),v=!0;var D=m;try{for(g(N),p=o(l);p!==null&&(!(p.expirationTime>N)||E&&!B());){var W=p.callback;if(typeof W=="function"){p.callback=null,m=p.priorityLevel;var ee=W(p.expirationTime<=N);N=e.unstable_now(),typeof ee=="function"?p.callback=ee:p===o(l)&&n(l),g(N)}else n(l);p=o(l)}if(p!==null)var oo=!0;else{var ot=o(u);ot!==null&&X(w,ot.startTime-N),oo=!1}return oo}finally{p=null,m=D,v=!1}}var j=!1,A=null,P=-1,M=5,T=-1;function B(){return!(e.unstable_now()-T<M)}function Ve(){if(A!==null){var E=e.unstable_now();T=E;var N=!0;try{N=A(!0,E)}finally{N?pt():(j=!1,A=null)}}else j=!1}var pt;if(typeof f=="function")pt=function(){f(Ve)};else if(typeof MessageChannel<"u"){var Et=new MessageChannel,Ie=Et.port2;Et.port1.onmessage=Ve,pt=function(){Ie.postMessage(null)}}else pt=function(){b(Ve,0)};function to(E){A=E,j||(j=!0,pt())}function X(E,N){P=b(function(){E(e.unstable_now())},N)}e.unstable_IdlePriority=5,e.unstable_ImmediatePriority=1,e.unstable_LowPriority=4,e.unstable_NormalPriority=3,e.unstable_Profiling=null,e.unstable_UserBlockingPriority=2,e.unstable_cancelCallback=function(E){E.callback=null},e.unstable_continueExecution=function(){x||v||(x=!0,to(k))},e.unstable_forceFrameRate=function(E){0>E||125<E?console.error("forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"):M=0<E?Math.floor(1e3/E):5},e.unstable_getCurrentPriorityLevel=function(){return m},e.unstable_getFirstCallbackNode=function(){return o(l)},e.unstable_next=function(E){switch(m){case 1:case 2:case 3:var N=3;break;default:N=m}var D=m;m=N;try{return E()}finally{m=D}},e.unstable_pauseExecution=function(){},e.unstable_requestPaint=function(){},e.unstable_runWithPriority=function(E,N){switch(E){case 1:case 2:case 3:case 4:case 5:break;default:E=3}var D=m;m=E;try{return N()}finally{m=D}},e.unstable_scheduleCallback=function(E,N,D){var W=e.unstable_now();switch(typeof D=="object"&&D!==null?(D=D.delay,D=typeof D=="number"&&0<D?W+D:W):D=W,E){case 1:var ee=-1;break;case 2:ee=250;break;case 5:ee=1073741823;break;case 4:ee=1e4;break;default:ee=5e3}return ee=D+ee,E={id:d++,callback:N,priorityLevel:E,startTime:D,expirationTime:ee,sortIndex:-1},D>W?(E.sortIndex=D,t(u,E),o(l)===null&&E===o(u)&&(y?(h(P),P=-1):y=!0,X(w,D-W))):(E.sortIndex=ee,t(l,E),x||v||(x=!0,to(k))),E},e.unstable_shouldYield=B,e.unstable_wrapCallback=function(E){var N=m;return function(){var D=m;m=N;try{return E.apply(this,arguments)}finally{m=D}}}})(Qm);Km.exports=Qm;var dv=Km.exports;/**
 * @license React
 * react-dom.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */var mv=C,Re=dv;function S(e){for(var t="https://reactjs.org/docs/error-decoder.html?invariant="+e,o=1;o<arguments.length;o++)t+="&args[]="+encodeURIComponent(arguments[o]);return"Minified React error #"+e+"; visit "+t+" for the full message or use the non-minified dev environment for full errors and additional helpful warnings."}var Ym=new Set,Wn={};function ko(e,t){Yo(e,t),Yo(e+"Capture",t)}function Yo(e,t){for(Wn[e]=t,e=0;e<t.length;e++)Ym.add(t[e])}var kt=!(typeof window>"u"||typeof window.document>"u"||typeof window.document.createElement>"u"),ri=Object.prototype.hasOwnProperty,pv=/^[:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD][:A-Z_a-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u02FF\u0370-\u037D\u037F-\u1FFF\u200C-\u200D\u2070-\u218F\u2C00-\u2FEF\u3001-\uD7FF\uF900-\uFDCF\uFDF0-\uFFFD\-.0-9\u00B7\u0300-\u036F\u203F-\u2040]*$/,tc={},oc={};function fv(e){return ri.call(oc,e)?!0:ri.call(tc,e)?!1:pv.test(e)?oc[e]=!0:(tc[e]=!0,!1)}function hv(e,t,o,n){if(o!==null&&o.type===0)return!1;switch(typeof t){case"function":case"symbol":return!0;case"boolean":return n?!1:o!==null?!o.acceptsBooleans:(e=e.toLowerCase().slice(0,5),e!=="data-"&&e!=="aria-");default:return!1}}function gv(e,t,o,n){if(t===null||typeof t>"u"||hv(e,t,o,n))return!0;if(n)return!1;if(o!==null)switch(o.type){case 3:return!t;case 4:return t===!1;case 5:return isNaN(t);case 6:return isNaN(t)||1>t}return!1}function Pe(e,t,o,n,a,s,r){this.acceptsBooleans=t===2||t===3||t===4,this.attributeName=n,this.attributeNamespace=a,this.mustUseProperty=o,this.propertyName=e,this.type=t,this.sanitizeURL=s,this.removeEmptyString=r}var ge={};"children dangerouslySetInnerHTML defaultValue defaultChecked innerHTML suppressContentEditableWarning suppressHydrationWarning style".split(" ").forEach(function(e){ge[e]=new Pe(e,0,!1,e,null,!1,!1)});[["acceptCharset","accept-charset"],["className","class"],["htmlFor","for"],["httpEquiv","http-equiv"]].forEach(function(e){var t=e[0];ge[t]=new Pe(t,1,!1,e[1],null,!1,!1)});["contentEditable","draggable","spellCheck","value"].forEach(function(e){ge[e]=new Pe(e,2,!1,e.toLowerCase(),null,!1,!1)});["autoReverse","externalResourcesRequired","focusable","preserveAlpha"].forEach(function(e){ge[e]=new Pe(e,2,!1,e,null,!1,!1)});"allowFullScreen async autoFocus autoPlay controls default defer disabled disablePictureInPicture disableRemotePlayback formNoValidate hidden loop noModule noValidate open playsInline readOnly required reversed scoped seamless itemScope".split(" ").forEach(function(e){ge[e]=new Pe(e,3,!1,e.toLowerCase(),null,!1,!1)});["checked","multiple","muted","selected"].forEach(function(e){ge[e]=new Pe(e,3,!0,e,null,!1,!1)});["capture","download"].forEach(function(e){ge[e]=new Pe(e,4,!1,e,null,!1,!1)});["cols","rows","size","span"].forEach(function(e){ge[e]=new Pe(e,6,!1,e,null,!1,!1)});["rowSpan","start"].forEach(function(e){ge[e]=new Pe(e,5,!1,e.toLowerCase(),null,!1,!1)});var Cl=/[\-:]([a-z])/g;function Sl(e){return e[1].toUpperCase()}"accent-height alignment-baseline arabic-form baseline-shift cap-height clip-path clip-rule color-interpolation color-interpolation-filters color-profile color-rendering dominant-baseline enable-background fill-opacity fill-rule flood-color flood-opacity font-family font-size font-size-adjust font-stretch font-style font-variant font-weight glyph-name glyph-orientation-horizontal glyph-orientation-vertical horiz-adv-x horiz-origin-x image-rendering letter-spacing lighting-color marker-end marker-mid marker-start overline-position overline-thickness paint-order panose-1 pointer-events rendering-intent shape-rendering stop-color stop-opacity strikethrough-position strikethrough-thickness stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity stroke-width text-anchor text-decoration text-rendering underline-position underline-thickness unicode-bidi unicode-range units-per-em v-alphabetic v-hanging v-ideographic v-mathematical vector-effect vert-adv-y vert-origin-x vert-origin-y word-spacing writing-mode xmlns:xlink x-height".split(" ").forEach(function(e){var t=e.replace(Cl,Sl);ge[t]=new Pe(t,1,!1,e,null,!1,!1)});"xlink:actuate xlink:arcrole xlink:role xlink:show xlink:title xlink:type".split(" ").forEach(function(e){var t=e.replace(Cl,Sl);ge[t]=new Pe(t,1,!1,e,"http://www.w3.org/1999/xlink",!1,!1)});["xml:base","xml:lang","xml:space"].forEach(function(e){var t=e.replace(Cl,Sl);ge[t]=new Pe(t,1,!1,e,"http://www.w3.org/XML/1998/namespace",!1,!1)});["tabIndex","crossOrigin"].forEach(function(e){ge[e]=new Pe(e,1,!1,e.toLowerCase(),null,!1,!1)});ge.xlinkHref=new Pe("xlinkHref",1,!1,"xlink:href","http://www.w3.org/1999/xlink",!0,!1);["src","href","action","formAction"].forEach(function(e){ge[e]=new Pe(e,1,!1,e.toLowerCase(),null,!0,!0)});function Pl(e,t,o,n){var a=ge.hasOwnProperty(t)?ge[t]:null;(a!==null?a.type!==0:n||!(2<t.length)||t[0]!=="o"&&t[0]!=="O"||t[1]!=="n"&&t[1]!=="N")&&(gv(t,o,a,n)&&(o=null),n||a===null?fv(t)&&(o===null?e.removeAttribute(t):e.setAttribute(t,""+o)):a.mustUseProperty?e[a.propertyName]=o===null?a.type===3?!1:"":o:(t=a.attributeName,n=a.attributeNamespace,o===null?e.removeAttribute(t):(a=a.type,o=a===3||a===4&&o===!0?"":""+o,n?e.setAttributeNS(n,t,o):e.setAttribute(t,o))))}var jt=mv.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED,Pa=Symbol.for("react.element"),jo=Symbol.for("react.portal"),Eo=Symbol.for("react.fragment"),jl=Symbol.for("react.strict_mode"),ii=Symbol.for("react.profiler"),Xm=Symbol.for("react.provider"),Zm=Symbol.for("react.context"),El=Symbol.for("react.forward_ref"),li=Symbol.for("react.suspense"),ui=Symbol.for("react.suspense_list"),Al=Symbol.for("react.memo"),Mt=Symbol.for("react.lazy"),Jm=Symbol.for("react.offscreen"),nc=Symbol.iterator;function fn(e){return e===null||typeof e!="object"?null:(e=nc&&e[nc]||e["@@iterator"],typeof e=="function"?e:null)}var Y=Object.assign,vr;function Sn(e){if(vr===void 0)try{throw Error()}catch(o){var t=o.stack.trim().match(/\n( *(at )?)/);vr=t&&t[1]||""}return`
`+vr+e}var yr=!1;function xr(e,t){if(!e||yr)return"";yr=!0;var o=Error.prepareStackTrace;Error.prepareStackTrace=void 0;try{if(t)if(t=function(){throw Error()},Object.defineProperty(t.prototype,"props",{set:function(){throw Error()}}),typeof Reflect=="object"&&Reflect.construct){try{Reflect.construct(t,[])}catch(u){var n=u}Reflect.construct(e,[],t)}else{try{t.call()}catch(u){n=u}e.call(t.prototype)}else{try{throw Error()}catch(u){n=u}e()}}catch(u){if(u&&n&&typeof u.stack=="string"){for(var a=u.stack.split(`
`),s=n.stack.split(`
`),r=a.length-1,i=s.length-1;1<=r&&0<=i&&a[r]!==s[i];)i--;for(;1<=r&&0<=i;r--,i--)if(a[r]!==s[i]){if(r!==1||i!==1)do if(r--,i--,0>i||a[r]!==s[i]){var l=`
`+a[r].replace(" at new "," at ");return e.displayName&&l.includes("<anonymous>")&&(l=l.replace("<anonymous>",e.displayName)),l}while(1<=r&&0<=i);break}}}finally{yr=!1,Error.prepareStackTrace=o}return(e=e?e.displayName||e.name:"")?Sn(e):""}function vv(e){switch(e.tag){case 5:return Sn(e.type);case 16:return Sn("Lazy");case 13:return Sn("Suspense");case 19:return Sn("SuspenseList");case 0:case 2:case 15:return e=xr(e.type,!1),e;case 11:return e=xr(e.type.render,!1),e;case 1:return e=xr(e.type,!0),e;default:return""}}function ci(e){if(e==null)return null;if(typeof e=="function")return e.displayName||e.name||null;if(typeof e=="string")return e;switch(e){case Eo:return"Fragment";case jo:return"Portal";case ii:return"Profiler";case jl:return"StrictMode";case li:return"Suspense";case ui:return"SuspenseList"}if(typeof e=="object")switch(e.$$typeof){case Zm:return(e.displayName||"Context")+".Consumer";case Xm:return(e._context.displayName||"Context")+".Provider";case El:var t=e.render;return e=e.displayName,e||(e=t.displayName||t.name||"",e=e!==""?"ForwardRef("+e+")":"ForwardRef"),e;case Al:return t=e.displayName||null,t!==null?t:ci(e.type)||"Memo";case Mt:t=e._payload,e=e._init;try{return ci(e(t))}catch{}}return null}function yv(e){var t=e.type;switch(e.tag){case 24:return"Cache";case 9:return(t.displayName||"Context")+".Consumer";case 10:return(t._context.displayName||"Context")+".Provider";case 18:return"DehydratedFragment";case 11:return e=t.render,e=e.displayName||e.name||"",t.displayName||(e!==""?"ForwardRef("+e+")":"ForwardRef");case 7:return"Fragment";case 5:return t;case 4:return"Portal";case 3:return"Root";case 6:return"Text";case 16:return ci(t);case 8:return t===jl?"StrictMode":"Mode";case 22:return"Offscreen";case 12:return"Profiler";case 21:return"Scope";case 13:return"Suspense";case 19:return"SuspenseList";case 25:return"TracingMarker";case 1:case 0:case 17:case 2:case 14:case 15:if(typeof t=="function")return t.displayName||t.name||null;if(typeof t=="string")return t}return null}function Gt(e){switch(typeof e){case"boolean":case"number":case"string":case"undefined":return e;case"object":return e;default:return""}}function ep(e){var t=e.type;return(e=e.nodeName)&&e.toLowerCase()==="input"&&(t==="checkbox"||t==="radio")}function xv(e){var t=ep(e)?"checked":"value",o=Object.getOwnPropertyDescriptor(e.constructor.prototype,t),n=""+e[t];if(!e.hasOwnProperty(t)&&typeof o<"u"&&typeof o.get=="function"&&typeof o.set=="function"){var a=o.get,s=o.set;return Object.defineProperty(e,t,{configurable:!0,get:function(){return a.call(this)},set:function(r){n=""+r,s.call(this,r)}}),Object.defineProperty(e,t,{enumerable:o.enumerable}),{getValue:function(){return n},setValue:function(r){n=""+r},stopTracking:function(){e._valueTracker=null,delete e[t]}}}}function ja(e){e._valueTracker||(e._valueTracker=xv(e))}function tp(e){if(!e)return!1;var t=e._valueTracker;if(!t)return!0;var o=t.getValue(),n="";return e&&(n=ep(e)?e.checked?"true":"false":e.value),e=n,e!==o?(t.setValue(e),!0):!1}function ds(e){if(e=e||(typeof document<"u"?document:void 0),typeof e>"u")return null;try{return e.activeElement||e.body}catch{return e.body}}function di(e,t){var o=t.checked;return Y({},t,{defaultChecked:void 0,defaultValue:void 0,value:void 0,checked:o??e._wrapperState.initialChecked})}function ac(e,t){var o=t.defaultValue==null?"":t.defaultValue,n=t.checked!=null?t.checked:t.defaultChecked;o=Gt(t.value!=null?t.value:o),e._wrapperState={initialChecked:n,initialValue:o,controlled:t.type==="checkbox"||t.type==="radio"?t.checked!=null:t.value!=null}}function op(e,t){t=t.checked,t!=null&&Pl(e,"checked",t,!1)}function mi(e,t){op(e,t);var o=Gt(t.value),n=t.type;if(o!=null)n==="number"?(o===0&&e.value===""||e.value!=o)&&(e.value=""+o):e.value!==""+o&&(e.value=""+o);else if(n==="submit"||n==="reset"){e.removeAttribute("value");return}t.hasOwnProperty("value")?pi(e,t.type,o):t.hasOwnProperty("defaultValue")&&pi(e,t.type,Gt(t.defaultValue)),t.checked==null&&t.defaultChecked!=null&&(e.defaultChecked=!!t.defaultChecked)}function sc(e,t,o){if(t.hasOwnProperty("value")||t.hasOwnProperty("defaultValue")){var n=t.type;if(!(n!=="submit"&&n!=="reset"||t.value!==void 0&&t.value!==null))return;t=""+e._wrapperState.initialValue,o||t===e.value||(e.value=t),e.defaultValue=t}o=e.name,o!==""&&(e.name=""),e.defaultChecked=!!e._wrapperState.initialChecked,o!==""&&(e.name=o)}function pi(e,t,o){(t!=="number"||ds(e.ownerDocument)!==e)&&(o==null?e.defaultValue=""+e._wrapperState.initialValue:e.defaultValue!==""+o&&(e.defaultValue=""+o))}var Pn=Array.isArray;function Uo(e,t,o,n){if(e=e.options,t){t={};for(var a=0;a<o.length;a++)t["$"+o[a]]=!0;for(o=0;o<e.length;o++)a=t.hasOwnProperty("$"+e[o].value),e[o].selected!==a&&(e[o].selected=a),a&&n&&(e[o].defaultSelected=!0)}else{for(o=""+Gt(o),t=null,a=0;a<e.length;a++){if(e[a].value===o){e[a].selected=!0,n&&(e[a].defaultSelected=!0);return}t!==null||e[a].disabled||(t=e[a])}t!==null&&(t.selected=!0)}}function fi(e,t){if(t.dangerouslySetInnerHTML!=null)throw Error(S(91));return Y({},t,{value:void 0,defaultValue:void 0,children:""+e._wrapperState.initialValue})}function rc(e,t){var o=t.value;if(o==null){if(o=t.children,t=t.defaultValue,o!=null){if(t!=null)throw Error(S(92));if(Pn(o)){if(1<o.length)throw Error(S(93));o=o[0]}t=o}t==null&&(t=""),o=t}e._wrapperState={initialValue:Gt(o)}}function np(e,t){var o=Gt(t.value),n=Gt(t.defaultValue);o!=null&&(o=""+o,o!==e.value&&(e.value=o),t.defaultValue==null&&e.defaultValue!==o&&(e.defaultValue=o)),n!=null&&(e.defaultValue=""+n)}function ic(e){var t=e.textContent;t===e._wrapperState.initialValue&&t!==""&&t!==null&&(e.value=t)}function ap(e){switch(e){case"svg":return"http://www.w3.org/2000/svg";case"math":return"http://www.w3.org/1998/Math/MathML";default:return"http://www.w3.org/1999/xhtml"}}function hi(e,t){return e==null||e==="http://www.w3.org/1999/xhtml"?ap(t):e==="http://www.w3.org/2000/svg"&&t==="foreignObject"?"http://www.w3.org/1999/xhtml":e}var Ea,sp=function(e){return typeof MSApp<"u"&&MSApp.execUnsafeLocalFunction?function(t,o,n,a){MSApp.execUnsafeLocalFunction(function(){return e(t,o,n,a)})}:e}(function(e,t){if(e.namespaceURI!=="http://www.w3.org/2000/svg"||"innerHTML"in e)e.innerHTML=t;else{for(Ea=Ea||document.createElement("div"),Ea.innerHTML="<svg>"+t.valueOf().toString()+"</svg>",t=Ea.firstChild;e.firstChild;)e.removeChild(e.firstChild);for(;t.firstChild;)e.appendChild(t.firstChild)}});function Gn(e,t){if(t){var o=e.firstChild;if(o&&o===e.lastChild&&o.nodeType===3){o.nodeValue=t;return}}e.textContent=t}var zn={animationIterationCount:!0,aspectRatio:!0,borderImageOutset:!0,borderImageSlice:!0,borderImageWidth:!0,boxFlex:!0,boxFlexGroup:!0,boxOrdinalGroup:!0,columnCount:!0,columns:!0,flex:!0,flexGrow:!0,flexPositive:!0,flexShrink:!0,flexNegative:!0,flexOrder:!0,gridArea:!0,gridRow:!0,gridRowEnd:!0,gridRowSpan:!0,gridRowStart:!0,gridColumn:!0,gridColumnEnd:!0,gridColumnSpan:!0,gridColumnStart:!0,fontWeight:!0,lineClamp:!0,lineHeight:!0,opacity:!0,order:!0,orphans:!0,tabSize:!0,widows:!0,zIndex:!0,zoom:!0,fillOpacity:!0,floodOpacity:!0,stopOpacity:!0,strokeDasharray:!0,strokeDashoffset:!0,strokeMiterlimit:!0,strokeOpacity:!0,strokeWidth:!0},wv=["Webkit","ms","Moz","O"];Object.keys(zn).forEach(function(e){wv.forEach(function(t){t=t+e.charAt(0).toUpperCase()+e.substring(1),zn[t]=zn[e]})});function rp(e,t,o){return t==null||typeof t=="boolean"||t===""?"":o||typeof t!="number"||t===0||zn.hasOwnProperty(e)&&zn[e]?(""+t).trim():t+"px"}function ip(e,t){e=e.style;for(var o in t)if(t.hasOwnProperty(o)){var n=o.indexOf("--")===0,a=rp(o,t[o],n);o==="float"&&(o="cssFloat"),n?e.setProperty(o,a):e[o]=a}}var bv=Y({menuitem:!0},{area:!0,base:!0,br:!0,col:!0,embed:!0,hr:!0,img:!0,input:!0,keygen:!0,link:!0,meta:!0,param:!0,source:!0,track:!0,wbr:!0});function gi(e,t){if(t){if(bv[e]&&(t.children!=null||t.dangerouslySetInnerHTML!=null))throw Error(S(137,e));if(t.dangerouslySetInnerHTML!=null){if(t.children!=null)throw Error(S(60));if(typeof t.dangerouslySetInnerHTML!="object"||!("__html"in t.dangerouslySetInnerHTML))throw Error(S(61))}if(t.style!=null&&typeof t.style!="object")throw Error(S(62))}}function vi(e,t){if(e.indexOf("-")===-1)return typeof t.is=="string";switch(e){case"annotation-xml":case"color-profile":case"font-face":case"font-face-src":case"font-face-uri":case"font-face-format":case"font-face-name":case"missing-glyph":return!1;default:return!0}}var yi=null;function ql(e){return e=e.target||e.srcElement||window,e.correspondingUseElement&&(e=e.correspondingUseElement),e.nodeType===3?e.parentNode:e}var xi=null,$o=null,Wo=null;function lc(e){if(e=ha(e)){if(typeof xi!="function")throw Error(S(280));var t=e.stateNode;t&&(t=Ks(t),xi(e.stateNode,e.type,t))}}function lp(e){$o?Wo?Wo.push(e):Wo=[e]:$o=e}function up(){if($o){var e=$o,t=Wo;if(Wo=$o=null,lc(e),t)for(e=0;e<t.length;e++)lc(t[e])}}function cp(e,t){return e(t)}function dp(){}var wr=!1;function mp(e,t,o){if(wr)return e(t,o);wr=!0;try{return cp(e,t,o)}finally{wr=!1,($o!==null||Wo!==null)&&(dp(),up())}}function Hn(e,t){var o=e.stateNode;if(o===null)return null;var n=Ks(o);if(n===null)return null;o=n[t];e:switch(t){case"onClick":case"onClickCapture":case"onDoubleClick":case"onDoubleClickCapture":case"onMouseDown":case"onMouseDownCapture":case"onMouseMove":case"onMouseMoveCapture":case"onMouseUp":case"onMouseUpCapture":case"onMouseEnter":(n=!n.disabled)||(e=e.type,n=!(e==="button"||e==="input"||e==="select"||e==="textarea")),e=!n;break e;default:e=!1}if(e)return null;if(o&&typeof o!="function")throw Error(S(231,t,typeof o));return o}var wi=!1;if(kt)try{var hn={};Object.defineProperty(hn,"passive",{get:function(){wi=!0}}),window.addEventListener("test",hn,hn),window.removeEventListener("test",hn,hn)}catch{wi=!1}function kv(e,t,o,n,a,s,r,i,l){var u=Array.prototype.slice.call(arguments,3);try{t.apply(o,u)}catch(d){this.onError(d)}}var Mn=!1,ms=null,ps=!1,bi=null,Cv={onError:function(e){Mn=!0,ms=e}};function Sv(e,t,o,n,a,s,r,i,l){Mn=!1,ms=null,kv.apply(Cv,arguments)}function Pv(e,t,o,n,a,s,r,i,l){if(Sv.apply(this,arguments),Mn){if(Mn){var u=ms;Mn=!1,ms=null}else throw Error(S(198));ps||(ps=!0,bi=u)}}function Co(e){var t=e,o=e;if(e.alternate)for(;t.return;)t=t.return;else{e=t;do t=e,t.flags&4098&&(o=t.return),e=t.return;while(e)}return t.tag===3?o:null}function pp(e){if(e.tag===13){var t=e.memoizedState;if(t===null&&(e=e.alternate,e!==null&&(t=e.memoizedState)),t!==null)return t.dehydrated}return null}function uc(e){if(Co(e)!==e)throw Error(S(188))}function jv(e){var t=e.alternate;if(!t){if(t=Co(e),t===null)throw Error(S(188));return t!==e?null:e}for(var o=e,n=t;;){var a=o.return;if(a===null)break;var s=a.alternate;if(s===null){if(n=a.return,n!==null){o=n;continue}break}if(a.child===s.child){for(s=a.child;s;){if(s===o)return uc(a),e;if(s===n)return uc(a),t;s=s.sibling}throw Error(S(188))}if(o.return!==n.return)o=a,n=s;else{for(var r=!1,i=a.child;i;){if(i===o){r=!0,o=a,n=s;break}if(i===n){r=!0,n=a,o=s;break}i=i.sibling}if(!r){for(i=s.child;i;){if(i===o){r=!0,o=s,n=a;break}if(i===n){r=!0,n=s,o=a;break}i=i.sibling}if(!r)throw Error(S(189))}}if(o.alternate!==n)throw Error(S(190))}if(o.tag!==3)throw Error(S(188));return o.stateNode.current===o?e:t}function fp(e){return e=jv(e),e!==null?hp(e):null}function hp(e){if(e.tag===5||e.tag===6)return e;for(e=e.child;e!==null;){var t=hp(e);if(t!==null)return t;e=e.sibling}return null}var gp=Re.unstable_scheduleCallback,cc=Re.unstable_cancelCallback,Ev=Re.unstable_shouldYield,Av=Re.unstable_requestPaint,te=Re.unstable_now,qv=Re.unstable_getCurrentPriorityLevel,Tl=Re.unstable_ImmediatePriority,vp=Re.unstable_UserBlockingPriority,fs=Re.unstable_NormalPriority,Tv=Re.unstable_LowPriority,yp=Re.unstable_IdlePriority,$s=null,it=null;function zv(e){if(it&&typeof it.onCommitFiberRoot=="function")try{it.onCommitFiberRoot($s,e,void 0,(e.current.flags&128)===128)}catch{}}var Ze=Math.clz32?Math.clz32:Rv,Mv=Math.log,Nv=Math.LN2;function Rv(e){return e>>>=0,e===0?32:31-(Mv(e)/Nv|0)|0}var Aa=64,qa=4194304;function jn(e){switch(e&-e){case 1:return 1;case 2:return 2;case 4:return 4;case 8:return 8;case 16:return 16;case 32:return 32;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return e&4194240;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return e&130023424;case 134217728:return 134217728;case 268435456:return 268435456;case 536870912:return 536870912;case 1073741824:return 1073741824;default:return e}}function hs(e,t){var o=e.pendingLanes;if(o===0)return 0;var n=0,a=e.suspendedLanes,s=e.pingedLanes,r=o&268435455;if(r!==0){var i=r&~a;i!==0?n=jn(i):(s&=r,s!==0&&(n=jn(s)))}else r=o&~a,r!==0?n=jn(r):s!==0&&(n=jn(s));if(n===0)return 0;if(t!==0&&t!==n&&!(t&a)&&(a=n&-n,s=t&-t,a>=s||a===16&&(s&4194240)!==0))return t;if(n&4&&(n|=o&16),t=e.entangledLanes,t!==0)for(e=e.entanglements,t&=n;0<t;)o=31-Ze(t),a=1<<o,n|=e[o],t&=~a;return n}function Dv(e,t){switch(e){case 1:case 2:case 4:return t+250;case 8:case 16:case 32:case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:return t+5e3;case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:return-1;case 134217728:case 268435456:case 536870912:case 1073741824:return-1;default:return-1}}function Lv(e,t){for(var o=e.suspendedLanes,n=e.pingedLanes,a=e.expirationTimes,s=e.pendingLanes;0<s;){var r=31-Ze(s),i=1<<r,l=a[r];l===-1?(!(i&o)||i&n)&&(a[r]=Dv(i,t)):l<=t&&(e.expiredLanes|=i),s&=~i}}function ki(e){return e=e.pendingLanes&-1073741825,e!==0?e:e&1073741824?1073741824:0}function xp(){var e=Aa;return Aa<<=1,!(Aa&4194240)&&(Aa=64),e}function br(e){for(var t=[],o=0;31>o;o++)t.push(e);return t}function pa(e,t,o){e.pendingLanes|=t,t!==536870912&&(e.suspendedLanes=0,e.pingedLanes=0),e=e.eventTimes,t=31-Ze(t),e[t]=o}function Ov(e,t){var o=e.pendingLanes&~t;e.pendingLanes=t,e.suspendedLanes=0,e.pingedLanes=0,e.expiredLanes&=t,e.mutableReadLanes&=t,e.entangledLanes&=t,t=e.entanglements;var n=e.eventTimes;for(e=e.expirationTimes;0<o;){var a=31-Ze(o),s=1<<a;t[a]=0,n[a]=-1,e[a]=-1,o&=~s}}function zl(e,t){var o=e.entangledLanes|=t;for(e=e.entanglements;o;){var n=31-Ze(o),a=1<<n;a&t|e[n]&t&&(e[n]|=t),o&=~a}}var _=0;function wp(e){return e&=-e,1<e?4<e?e&268435455?16:536870912:4:1}var bp,Ml,kp,Cp,Sp,Ci=!1,Ta=[],Vt=null,It=null,_t=null,Kn=new Map,Qn=new Map,Rt=[],Vv="mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset submit".split(" ");function dc(e,t){switch(e){case"focusin":case"focusout":Vt=null;break;case"dragenter":case"dragleave":It=null;break;case"mouseover":case"mouseout":_t=null;break;case"pointerover":case"pointerout":Kn.delete(t.pointerId);break;case"gotpointercapture":case"lostpointercapture":Qn.delete(t.pointerId)}}function gn(e,t,o,n,a,s){return e===null||e.nativeEvent!==s?(e={blockedOn:t,domEventName:o,eventSystemFlags:n,nativeEvent:s,targetContainers:[a]},t!==null&&(t=ha(t),t!==null&&Ml(t)),e):(e.eventSystemFlags|=n,t=e.targetContainers,a!==null&&t.indexOf(a)===-1&&t.push(a),e)}function Iv(e,t,o,n,a){switch(t){case"focusin":return Vt=gn(Vt,e,t,o,n,a),!0;case"dragenter":return It=gn(It,e,t,o,n,a),!0;case"mouseover":return _t=gn(_t,e,t,o,n,a),!0;case"pointerover":var s=a.pointerId;return Kn.set(s,gn(Kn.get(s)||null,e,t,o,n,a)),!0;case"gotpointercapture":return s=a.pointerId,Qn.set(s,gn(Qn.get(s)||null,e,t,o,n,a)),!0}return!1}function Pp(e){var t=uo(e.target);if(t!==null){var o=Co(t);if(o!==null){if(t=o.tag,t===13){if(t=pp(o),t!==null){e.blockedOn=t,Sp(e.priority,function(){kp(o)});return}}else if(t===3&&o.stateNode.current.memoizedState.isDehydrated){e.blockedOn=o.tag===3?o.stateNode.containerInfo:null;return}}}e.blockedOn=null}function Ka(e){if(e.blockedOn!==null)return!1;for(var t=e.targetContainers;0<t.length;){var o=Si(e.domEventName,e.eventSystemFlags,t[0],e.nativeEvent);if(o===null){o=e.nativeEvent;var n=new o.constructor(o.type,o);yi=n,o.target.dispatchEvent(n),yi=null}else return t=ha(o),t!==null&&Ml(t),e.blockedOn=o,!1;t.shift()}return!0}function mc(e,t,o){Ka(e)&&o.delete(t)}function _v(){Ci=!1,Vt!==null&&Ka(Vt)&&(Vt=null),It!==null&&Ka(It)&&(It=null),_t!==null&&Ka(_t)&&(_t=null),Kn.forEach(mc),Qn.forEach(mc)}function vn(e,t){e.blockedOn===t&&(e.blockedOn=null,Ci||(Ci=!0,Re.unstable_scheduleCallback(Re.unstable_NormalPriority,_v)))}function Yn(e){function t(a){return vn(a,e)}if(0<Ta.length){vn(Ta[0],e);for(var o=1;o<Ta.length;o++){var n=Ta[o];n.blockedOn===e&&(n.blockedOn=null)}}for(Vt!==null&&vn(Vt,e),It!==null&&vn(It,e),_t!==null&&vn(_t,e),Kn.forEach(t),Qn.forEach(t),o=0;o<Rt.length;o++)n=Rt[o],n.blockedOn===e&&(n.blockedOn=null);for(;0<Rt.length&&(o=Rt[0],o.blockedOn===null);)Pp(o),o.blockedOn===null&&Rt.shift()}var Go=jt.ReactCurrentBatchConfig,gs=!0;function Fv(e,t,o,n){var a=_,s=Go.transition;Go.transition=null;try{_=1,Nl(e,t,o,n)}finally{_=a,Go.transition=s}}function Bv(e,t,o,n){var a=_,s=Go.transition;Go.transition=null;try{_=4,Nl(e,t,o,n)}finally{_=a,Go.transition=s}}function Nl(e,t,o,n){if(gs){var a=Si(e,t,o,n);if(a===null)zr(e,t,n,vs,o),dc(e,n);else if(Iv(a,e,t,o,n))n.stopPropagation();else if(dc(e,n),t&4&&-1<Vv.indexOf(e)){for(;a!==null;){var s=ha(a);if(s!==null&&bp(s),s=Si(e,t,o,n),s===null&&zr(e,t,n,vs,o),s===a)break;a=s}a!==null&&n.stopPropagation()}else zr(e,t,n,null,o)}}var vs=null;function Si(e,t,o,n){if(vs=null,e=ql(n),e=uo(e),e!==null)if(t=Co(e),t===null)e=null;else if(o=t.tag,o===13){if(e=pp(t),e!==null)return e;e=null}else if(o===3){if(t.stateNode.current.memoizedState.isDehydrated)return t.tag===3?t.stateNode.containerInfo:null;e=null}else t!==e&&(e=null);return vs=e,null}function jp(e){switch(e){case"cancel":case"click":case"close":case"contextmenu":case"copy":case"cut":case"auxclick":case"dblclick":case"dragend":case"dragstart":case"drop":case"focusin":case"focusout":case"input":case"invalid":case"keydown":case"keypress":case"keyup":case"mousedown":case"mouseup":case"paste":case"pause":case"play":case"pointercancel":case"pointerdown":case"pointerup":case"ratechange":case"reset":case"resize":case"seeked":case"submit":case"touchcancel":case"touchend":case"touchstart":case"volumechange":case"change":case"selectionchange":case"textInput":case"compositionstart":case"compositionend":case"compositionupdate":case"beforeblur":case"afterblur":case"beforeinput":case"blur":case"fullscreenchange":case"focus":case"hashchange":case"popstate":case"select":case"selectstart":return 1;case"drag":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"mousemove":case"mouseout":case"mouseover":case"pointermove":case"pointerout":case"pointerover":case"scroll":case"toggle":case"touchmove":case"wheel":case"mouseenter":case"mouseleave":case"pointerenter":case"pointerleave":return 4;case"message":switch(qv()){case Tl:return 1;case vp:return 4;case fs:case Tv:return 16;case yp:return 536870912;default:return 16}default:return 16}}var Lt=null,Rl=null,Qa=null;function Ep(){if(Qa)return Qa;var e,t=Rl,o=t.length,n,a="value"in Lt?Lt.value:Lt.textContent,s=a.length;for(e=0;e<o&&t[e]===a[e];e++);var r=o-e;for(n=1;n<=r&&t[o-n]===a[s-n];n++);return Qa=a.slice(e,1<n?1-n:void 0)}function Ya(e){var t=e.keyCode;return"charCode"in e?(e=e.charCode,e===0&&t===13&&(e=13)):e=t,e===10&&(e=13),32<=e||e===13?e:0}function za(){return!0}function pc(){return!1}function Oe(e){function t(o,n,a,s,r){this._reactName=o,this._targetInst=a,this.type=n,this.nativeEvent=s,this.target=r,this.currentTarget=null;for(var i in e)e.hasOwnProperty(i)&&(o=e[i],this[i]=o?o(s):s[i]);return this.isDefaultPrevented=(s.defaultPrevented!=null?s.defaultPrevented:s.returnValue===!1)?za:pc,this.isPropagationStopped=pc,this}return Y(t.prototype,{preventDefault:function(){this.defaultPrevented=!0;var o=this.nativeEvent;o&&(o.preventDefault?o.preventDefault():typeof o.returnValue!="unknown"&&(o.returnValue=!1),this.isDefaultPrevented=za)},stopPropagation:function(){var o=this.nativeEvent;o&&(o.stopPropagation?o.stopPropagation():typeof o.cancelBubble!="unknown"&&(o.cancelBubble=!0),this.isPropagationStopped=za)},persist:function(){},isPersistent:za}),t}var un={eventPhase:0,bubbles:0,cancelable:0,timeStamp:function(e){return e.timeStamp||Date.now()},defaultPrevented:0,isTrusted:0},Dl=Oe(un),fa=Y({},un,{view:0,detail:0}),Uv=Oe(fa),kr,Cr,yn,Ws=Y({},fa,{screenX:0,screenY:0,clientX:0,clientY:0,pageX:0,pageY:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,getModifierState:Ll,button:0,buttons:0,relatedTarget:function(e){return e.relatedTarget===void 0?e.fromElement===e.srcElement?e.toElement:e.fromElement:e.relatedTarget},movementX:function(e){return"movementX"in e?e.movementX:(e!==yn&&(yn&&e.type==="mousemove"?(kr=e.screenX-yn.screenX,Cr=e.screenY-yn.screenY):Cr=kr=0,yn=e),kr)},movementY:function(e){return"movementY"in e?e.movementY:Cr}}),fc=Oe(Ws),$v=Y({},Ws,{dataTransfer:0}),Wv=Oe($v),Gv=Y({},fa,{relatedTarget:0}),Sr=Oe(Gv),Hv=Y({},un,{animationName:0,elapsedTime:0,pseudoElement:0}),Kv=Oe(Hv),Qv=Y({},un,{clipboardData:function(e){return"clipboardData"in e?e.clipboardData:window.clipboardData}}),Yv=Oe(Qv),Xv=Y({},un,{data:0}),hc=Oe(Xv),Zv={Esc:"Escape",Spacebar:" ",Left:"ArrowLeft",Up:"ArrowUp",Right:"ArrowRight",Down:"ArrowDown",Del:"Delete",Win:"OS",Menu:"ContextMenu",Apps:"ContextMenu",Scroll:"ScrollLock",MozPrintableKey:"Unidentified"},Jv={8:"Backspace",9:"Tab",12:"Clear",13:"Enter",16:"Shift",17:"Control",18:"Alt",19:"Pause",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",45:"Insert",46:"Delete",112:"F1",113:"F2",114:"F3",115:"F4",116:"F5",117:"F6",118:"F7",119:"F8",120:"F9",121:"F10",122:"F11",123:"F12",144:"NumLock",145:"ScrollLock",224:"Meta"},e0={Alt:"altKey",Control:"ctrlKey",Meta:"metaKey",Shift:"shiftKey"};function t0(e){var t=this.nativeEvent;return t.getModifierState?t.getModifierState(e):(e=e0[e])?!!t[e]:!1}function Ll(){return t0}var o0=Y({},fa,{key:function(e){if(e.key){var t=Zv[e.key]||e.key;if(t!=="Unidentified")return t}return e.type==="keypress"?(e=Ya(e),e===13?"Enter":String.fromCharCode(e)):e.type==="keydown"||e.type==="keyup"?Jv[e.keyCode]||"Unidentified":""},code:0,location:0,ctrlKey:0,shiftKey:0,altKey:0,metaKey:0,repeat:0,locale:0,getModifierState:Ll,charCode:function(e){return e.type==="keypress"?Ya(e):0},keyCode:function(e){return e.type==="keydown"||e.type==="keyup"?e.keyCode:0},which:function(e){return e.type==="keypress"?Ya(e):e.type==="keydown"||e.type==="keyup"?e.keyCode:0}}),n0=Oe(o0),a0=Y({},Ws,{pointerId:0,width:0,height:0,pressure:0,tangentialPressure:0,tiltX:0,tiltY:0,twist:0,pointerType:0,isPrimary:0}),gc=Oe(a0),s0=Y({},fa,{touches:0,targetTouches:0,changedTouches:0,altKey:0,metaKey:0,ctrlKey:0,shiftKey:0,getModifierState:Ll}),r0=Oe(s0),i0=Y({},un,{propertyName:0,elapsedTime:0,pseudoElement:0}),l0=Oe(i0),u0=Y({},Ws,{deltaX:function(e){return"deltaX"in e?e.deltaX:"wheelDeltaX"in e?-e.wheelDeltaX:0},deltaY:function(e){return"deltaY"in e?e.deltaY:"wheelDeltaY"in e?-e.wheelDeltaY:"wheelDelta"in e?-e.wheelDelta:0},deltaZ:0,deltaMode:0}),c0=Oe(u0),d0=[9,13,27,32],Ol=kt&&"CompositionEvent"in window,Nn=null;kt&&"documentMode"in document&&(Nn=document.documentMode);var m0=kt&&"TextEvent"in window&&!Nn,Ap=kt&&(!Ol||Nn&&8<Nn&&11>=Nn),vc=" ",yc=!1;function qp(e,t){switch(e){case"keyup":return d0.indexOf(t.keyCode)!==-1;case"keydown":return t.keyCode!==229;case"keypress":case"mousedown":case"focusout":return!0;default:return!1}}function Tp(e){return e=e.detail,typeof e=="object"&&"data"in e?e.data:null}var Ao=!1;function p0(e,t){switch(e){case"compositionend":return Tp(t);case"keypress":return t.which!==32?null:(yc=!0,vc);case"textInput":return e=t.data,e===vc&&yc?null:e;default:return null}}function f0(e,t){if(Ao)return e==="compositionend"||!Ol&&qp(e,t)?(e=Ep(),Qa=Rl=Lt=null,Ao=!1,e):null;switch(e){case"paste":return null;case"keypress":if(!(t.ctrlKey||t.altKey||t.metaKey)||t.ctrlKey&&t.altKey){if(t.char&&1<t.char.length)return t.char;if(t.which)return String.fromCharCode(t.which)}return null;case"compositionend":return Ap&&t.locale!=="ko"?null:t.data;default:return null}}var h0={color:!0,date:!0,datetime:!0,"datetime-local":!0,email:!0,month:!0,number:!0,password:!0,range:!0,search:!0,tel:!0,text:!0,time:!0,url:!0,week:!0};function xc(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t==="input"?!!h0[e.type]:t==="textarea"}function zp(e,t,o,n){lp(n),t=ys(t,"onChange"),0<t.length&&(o=new Dl("onChange","change",null,o,n),e.push({event:o,listeners:t}))}var Rn=null,Xn=null;function g0(e){Bp(e,0)}function Gs(e){var t=zo(e);if(tp(t))return e}function v0(e,t){if(e==="change")return t}var Mp=!1;if(kt){var Pr;if(kt){var jr="oninput"in document;if(!jr){var wc=document.createElement("div");wc.setAttribute("oninput","return;"),jr=typeof wc.oninput=="function"}Pr=jr}else Pr=!1;Mp=Pr&&(!document.documentMode||9<document.documentMode)}function bc(){Rn&&(Rn.detachEvent("onpropertychange",Np),Xn=Rn=null)}function Np(e){if(e.propertyName==="value"&&Gs(Xn)){var t=[];zp(t,Xn,e,ql(e)),mp(g0,t)}}function y0(e,t,o){e==="focusin"?(bc(),Rn=t,Xn=o,Rn.attachEvent("onpropertychange",Np)):e==="focusout"&&bc()}function x0(e){if(e==="selectionchange"||e==="keyup"||e==="keydown")return Gs(Xn)}function w0(e,t){if(e==="click")return Gs(t)}function b0(e,t){if(e==="input"||e==="change")return Gs(t)}function k0(e,t){return e===t&&(e!==0||1/e===1/t)||e!==e&&t!==t}var et=typeof Object.is=="function"?Object.is:k0;function Zn(e,t){if(et(e,t))return!0;if(typeof e!="object"||e===null||typeof t!="object"||t===null)return!1;var o=Object.keys(e),n=Object.keys(t);if(o.length!==n.length)return!1;for(n=0;n<o.length;n++){var a=o[n];if(!ri.call(t,a)||!et(e[a],t[a]))return!1}return!0}function kc(e){for(;e&&e.firstChild;)e=e.firstChild;return e}function Cc(e,t){var o=kc(e);e=0;for(var n;o;){if(o.nodeType===3){if(n=e+o.textContent.length,e<=t&&n>=t)return{node:o,offset:t-e};e=n}e:{for(;o;){if(o.nextSibling){o=o.nextSibling;break e}o=o.parentNode}o=void 0}o=kc(o)}}function Rp(e,t){return e&&t?e===t?!0:e&&e.nodeType===3?!1:t&&t.nodeType===3?Rp(e,t.parentNode):"contains"in e?e.contains(t):e.compareDocumentPosition?!!(e.compareDocumentPosition(t)&16):!1:!1}function Dp(){for(var e=window,t=ds();t instanceof e.HTMLIFrameElement;){try{var o=typeof t.contentWindow.location.href=="string"}catch{o=!1}if(o)e=t.contentWindow;else break;t=ds(e.document)}return t}function Vl(e){var t=e&&e.nodeName&&e.nodeName.toLowerCase();return t&&(t==="input"&&(e.type==="text"||e.type==="search"||e.type==="tel"||e.type==="url"||e.type==="password")||t==="textarea"||e.contentEditable==="true")}function C0(e){var t=Dp(),o=e.focusedElem,n=e.selectionRange;if(t!==o&&o&&o.ownerDocument&&Rp(o.ownerDocument.documentElement,o)){if(n!==null&&Vl(o)){if(t=n.start,e=n.end,e===void 0&&(e=t),"selectionStart"in o)o.selectionStart=t,o.selectionEnd=Math.min(e,o.value.length);else if(e=(t=o.ownerDocument||document)&&t.defaultView||window,e.getSelection){e=e.getSelection();var a=o.textContent.length,s=Math.min(n.start,a);n=n.end===void 0?s:Math.min(n.end,a),!e.extend&&s>n&&(a=n,n=s,s=a),a=Cc(o,s);var r=Cc(o,n);a&&r&&(e.rangeCount!==1||e.anchorNode!==a.node||e.anchorOffset!==a.offset||e.focusNode!==r.node||e.focusOffset!==r.offset)&&(t=t.createRange(),t.setStart(a.node,a.offset),e.removeAllRanges(),s>n?(e.addRange(t),e.extend(r.node,r.offset)):(t.setEnd(r.node,r.offset),e.addRange(t)))}}for(t=[],e=o;e=e.parentNode;)e.nodeType===1&&t.push({element:e,left:e.scrollLeft,top:e.scrollTop});for(typeof o.focus=="function"&&o.focus(),o=0;o<t.length;o++)e=t[o],e.element.scrollLeft=e.left,e.element.scrollTop=e.top}}var S0=kt&&"documentMode"in document&&11>=document.documentMode,qo=null,Pi=null,Dn=null,ji=!1;function Sc(e,t,o){var n=o.window===o?o.document:o.nodeType===9?o:o.ownerDocument;ji||qo==null||qo!==ds(n)||(n=qo,"selectionStart"in n&&Vl(n)?n={start:n.selectionStart,end:n.selectionEnd}:(n=(n.ownerDocument&&n.ownerDocument.defaultView||window).getSelection(),n={anchorNode:n.anchorNode,anchorOffset:n.anchorOffset,focusNode:n.focusNode,focusOffset:n.focusOffset}),Dn&&Zn(Dn,n)||(Dn=n,n=ys(Pi,"onSelect"),0<n.length&&(t=new Dl("onSelect","select",null,t,o),e.push({event:t,listeners:n}),t.target=qo)))}function Ma(e,t){var o={};return o[e.toLowerCase()]=t.toLowerCase(),o["Webkit"+e]="webkit"+t,o["Moz"+e]="moz"+t,o}var To={animationend:Ma("Animation","AnimationEnd"),animationiteration:Ma("Animation","AnimationIteration"),animationstart:Ma("Animation","AnimationStart"),transitionend:Ma("Transition","TransitionEnd")},Er={},Lp={};kt&&(Lp=document.createElement("div").style,"AnimationEvent"in window||(delete To.animationend.animation,delete To.animationiteration.animation,delete To.animationstart.animation),"TransitionEvent"in window||delete To.transitionend.transition);function Hs(e){if(Er[e])return Er[e];if(!To[e])return e;var t=To[e],o;for(o in t)if(t.hasOwnProperty(o)&&o in Lp)return Er[e]=t[o];return e}var Op=Hs("animationend"),Vp=Hs("animationiteration"),Ip=Hs("animationstart"),_p=Hs("transitionend"),Fp=new Map,Pc="abort auxClick cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(" ");function Xt(e,t){Fp.set(e,t),ko(t,[e])}for(var Ar=0;Ar<Pc.length;Ar++){var qr=Pc[Ar],P0=qr.toLowerCase(),j0=qr[0].toUpperCase()+qr.slice(1);Xt(P0,"on"+j0)}Xt(Op,"onAnimationEnd");Xt(Vp,"onAnimationIteration");Xt(Ip,"onAnimationStart");Xt("dblclick","onDoubleClick");Xt("focusin","onFocus");Xt("focusout","onBlur");Xt(_p,"onTransitionEnd");Yo("onMouseEnter",["mouseout","mouseover"]);Yo("onMouseLeave",["mouseout","mouseover"]);Yo("onPointerEnter",["pointerout","pointerover"]);Yo("onPointerLeave",["pointerout","pointerover"]);ko("onChange","change click focusin focusout input keydown keyup selectionchange".split(" "));ko("onSelect","focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(" "));ko("onBeforeInput",["compositionend","keypress","textInput","paste"]);ko("onCompositionEnd","compositionend focusout keydown keypress keyup mousedown".split(" "));ko("onCompositionStart","compositionstart focusout keydown keypress keyup mousedown".split(" "));ko("onCompositionUpdate","compositionupdate focusout keydown keypress keyup mousedown".split(" "));var En="abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(" "),E0=new Set("cancel close invalid load scroll toggle".split(" ").concat(En));function jc(e,t,o){var n=e.type||"unknown-event";e.currentTarget=o,Pv(n,t,void 0,e),e.currentTarget=null}function Bp(e,t){t=(t&4)!==0;for(var o=0;o<e.length;o++){var n=e[o],a=n.event;n=n.listeners;e:{var s=void 0;if(t)for(var r=n.length-1;0<=r;r--){var i=n[r],l=i.instance,u=i.currentTarget;if(i=i.listener,l!==s&&a.isPropagationStopped())break e;jc(a,i,u),s=l}else for(r=0;r<n.length;r++){if(i=n[r],l=i.instance,u=i.currentTarget,i=i.listener,l!==s&&a.isPropagationStopped())break e;jc(a,i,u),s=l}}}if(ps)throw e=bi,ps=!1,bi=null,e}function U(e,t){var o=t[zi];o===void 0&&(o=t[zi]=new Set);var n=e+"__bubble";o.has(n)||(Up(t,e,2,!1),o.add(n))}function Tr(e,t,o){var n=0;t&&(n|=4),Up(o,e,n,t)}var Na="_reactListening"+Math.random().toString(36).slice(2);function Jn(e){if(!e[Na]){e[Na]=!0,Ym.forEach(function(o){o!=="selectionchange"&&(E0.has(o)||Tr(o,!1,e),Tr(o,!0,e))});var t=e.nodeType===9?e:e.ownerDocument;t===null||t[Na]||(t[Na]=!0,Tr("selectionchange",!1,t))}}function Up(e,t,o,n){switch(jp(t)){case 1:var a=Fv;break;case 4:a=Bv;break;default:a=Nl}o=a.bind(null,t,o,e),a=void 0,!wi||t!=="touchstart"&&t!=="touchmove"&&t!=="wheel"||(a=!0),n?a!==void 0?e.addEventListener(t,o,{capture:!0,passive:a}):e.addEventListener(t,o,!0):a!==void 0?e.addEventListener(t,o,{passive:a}):e.addEventListener(t,o,!1)}function zr(e,t,o,n,a){var s=n;if(!(t&1)&&!(t&2)&&n!==null)e:for(;;){if(n===null)return;var r=n.tag;if(r===3||r===4){var i=n.stateNode.containerInfo;if(i===a||i.nodeType===8&&i.parentNode===a)break;if(r===4)for(r=n.return;r!==null;){var l=r.tag;if((l===3||l===4)&&(l=r.stateNode.containerInfo,l===a||l.nodeType===8&&l.parentNode===a))return;r=r.return}for(;i!==null;){if(r=uo(i),r===null)return;if(l=r.tag,l===5||l===6){n=s=r;continue e}i=i.parentNode}}n=n.return}mp(function(){var u=s,d=ql(o),p=[];e:{var m=Fp.get(e);if(m!==void 0){var v=Dl,x=e;switch(e){case"keypress":if(Ya(o)===0)break e;case"keydown":case"keyup":v=n0;break;case"focusin":x="focus",v=Sr;break;case"focusout":x="blur",v=Sr;break;case"beforeblur":case"afterblur":v=Sr;break;case"click":if(o.button===2)break e;case"auxclick":case"dblclick":case"mousedown":case"mousemove":case"mouseup":case"mouseout":case"mouseover":case"contextmenu":v=fc;break;case"drag":case"dragend":case"dragenter":case"dragexit":case"dragleave":case"dragover":case"dragstart":case"drop":v=Wv;break;case"touchcancel":case"touchend":case"touchmove":case"touchstart":v=r0;break;case Op:case Vp:case Ip:v=Kv;break;case _p:v=l0;break;case"scroll":v=Uv;break;case"wheel":v=c0;break;case"copy":case"cut":case"paste":v=Yv;break;case"gotpointercapture":case"lostpointercapture":case"pointercancel":case"pointerdown":case"pointermove":case"pointerout":case"pointerover":case"pointerup":v=gc}var y=(t&4)!==0,b=!y&&e==="scroll",h=y?m!==null?m+"Capture":null:m;y=[];for(var f=u,g;f!==null;){g=f;var w=g.stateNode;if(g.tag===5&&w!==null&&(g=w,h!==null&&(w=Hn(f,h),w!=null&&y.push(ea(f,w,g)))),b)break;f=f.return}0<y.length&&(m=new v(m,x,null,o,d),p.push({event:m,listeners:y}))}}if(!(t&7)){e:{if(m=e==="mouseover"||e==="pointerover",v=e==="mouseout"||e==="pointerout",m&&o!==yi&&(x=o.relatedTarget||o.fromElement)&&(uo(x)||x[Ct]))break e;if((v||m)&&(m=d.window===d?d:(m=d.ownerDocument)?m.defaultView||m.parentWindow:window,v?(x=o.relatedTarget||o.toElement,v=u,x=x?uo(x):null,x!==null&&(b=Co(x),x!==b||x.tag!==5&&x.tag!==6)&&(x=null)):(v=null,x=u),v!==x)){if(y=fc,w="onMouseLeave",h="onMouseEnter",f="mouse",(e==="pointerout"||e==="pointerover")&&(y=gc,w="onPointerLeave",h="onPointerEnter",f="pointer"),b=v==null?m:zo(v),g=x==null?m:zo(x),m=new y(w,f+"leave",v,o,d),m.target=b,m.relatedTarget=g,w=null,uo(d)===u&&(y=new y(h,f+"enter",x,o,d),y.target=g,y.relatedTarget=b,w=y),b=w,v&&x)t:{for(y=v,h=x,f=0,g=y;g;g=Po(g))f++;for(g=0,w=h;w;w=Po(w))g++;for(;0<f-g;)y=Po(y),f--;for(;0<g-f;)h=Po(h),g--;for(;f--;){if(y===h||h!==null&&y===h.alternate)break t;y=Po(y),h=Po(h)}y=null}else y=null;v!==null&&Ec(p,m,v,y,!1),x!==null&&b!==null&&Ec(p,b,x,y,!0)}}e:{if(m=u?zo(u):window,v=m.nodeName&&m.nodeName.toLowerCase(),v==="select"||v==="input"&&m.type==="file")var k=v0;else if(xc(m))if(Mp)k=b0;else{k=x0;var j=y0}else(v=m.nodeName)&&v.toLowerCase()==="input"&&(m.type==="checkbox"||m.type==="radio")&&(k=w0);if(k&&(k=k(e,u))){zp(p,k,o,d);break e}j&&j(e,m,u),e==="focusout"&&(j=m._wrapperState)&&j.controlled&&m.type==="number"&&pi(m,"number",m.value)}switch(j=u?zo(u):window,e){case"focusin":(xc(j)||j.contentEditable==="true")&&(qo=j,Pi=u,Dn=null);break;case"focusout":Dn=Pi=qo=null;break;case"mousedown":ji=!0;break;case"contextmenu":case"mouseup":case"dragend":ji=!1,Sc(p,o,d);break;case"selectionchange":if(S0)break;case"keydown":case"keyup":Sc(p,o,d)}var A;if(Ol)e:{switch(e){case"compositionstart":var P="onCompositionStart";break e;case"compositionend":P="onCompositionEnd";break e;case"compositionupdate":P="onCompositionUpdate";break e}P=void 0}else Ao?qp(e,o)&&(P="onCompositionEnd"):e==="keydown"&&o.keyCode===229&&(P="onCompositionStart");P&&(Ap&&o.locale!=="ko"&&(Ao||P!=="onCompositionStart"?P==="onCompositionEnd"&&Ao&&(A=Ep()):(Lt=d,Rl="value"in Lt?Lt.value:Lt.textContent,Ao=!0)),j=ys(u,P),0<j.length&&(P=new hc(P,e,null,o,d),p.push({event:P,listeners:j}),A?P.data=A:(A=Tp(o),A!==null&&(P.data=A)))),(A=m0?p0(e,o):f0(e,o))&&(u=ys(u,"onBeforeInput"),0<u.length&&(d=new hc("onBeforeInput","beforeinput",null,o,d),p.push({event:d,listeners:u}),d.data=A))}Bp(p,t)})}function ea(e,t,o){return{instance:e,listener:t,currentTarget:o}}function ys(e,t){for(var o=t+"Capture",n=[];e!==null;){var a=e,s=a.stateNode;a.tag===5&&s!==null&&(a=s,s=Hn(e,o),s!=null&&n.unshift(ea(e,s,a)),s=Hn(e,t),s!=null&&n.push(ea(e,s,a))),e=e.return}return n}function Po(e){if(e===null)return null;do e=e.return;while(e&&e.tag!==5);return e||null}function Ec(e,t,o,n,a){for(var s=t._reactName,r=[];o!==null&&o!==n;){var i=o,l=i.alternate,u=i.stateNode;if(l!==null&&l===n)break;i.tag===5&&u!==null&&(i=u,a?(l=Hn(o,s),l!=null&&r.unshift(ea(o,l,i))):a||(l=Hn(o,s),l!=null&&r.push(ea(o,l,i)))),o=o.return}r.length!==0&&e.push({event:t,listeners:r})}var A0=/\r\n?/g,q0=/\u0000|\uFFFD/g;function Ac(e){return(typeof e=="string"?e:""+e).replace(A0,`
`).replace(q0,"")}function Ra(e,t,o){if(t=Ac(t),Ac(e)!==t&&o)throw Error(S(425))}function xs(){}var Ei=null,Ai=null;function qi(e,t){return e==="textarea"||e==="noscript"||typeof t.children=="string"||typeof t.children=="number"||typeof t.dangerouslySetInnerHTML=="object"&&t.dangerouslySetInnerHTML!==null&&t.dangerouslySetInnerHTML.__html!=null}var Ti=typeof setTimeout=="function"?setTimeout:void 0,T0=typeof clearTimeout=="function"?clearTimeout:void 0,qc=typeof Promise=="function"?Promise:void 0,z0=typeof queueMicrotask=="function"?queueMicrotask:typeof qc<"u"?function(e){return qc.resolve(null).then(e).catch(M0)}:Ti;function M0(e){setTimeout(function(){throw e})}function Mr(e,t){var o=t,n=0;do{var a=o.nextSibling;if(e.removeChild(o),a&&a.nodeType===8)if(o=a.data,o==="/$"){if(n===0){e.removeChild(a),Yn(t);return}n--}else o!=="$"&&o!=="$?"&&o!=="$!"||n++;o=a}while(o);Yn(t)}function Ft(e){for(;e!=null;e=e.nextSibling){var t=e.nodeType;if(t===1||t===3)break;if(t===8){if(t=e.data,t==="$"||t==="$!"||t==="$?")break;if(t==="/$")return null}}return e}function Tc(e){e=e.previousSibling;for(var t=0;e;){if(e.nodeType===8){var o=e.data;if(o==="$"||o==="$!"||o==="$?"){if(t===0)return e;t--}else o==="/$"&&t++}e=e.previousSibling}return null}var cn=Math.random().toString(36).slice(2),st="__reactFiber$"+cn,ta="__reactProps$"+cn,Ct="__reactContainer$"+cn,zi="__reactEvents$"+cn,N0="__reactListeners$"+cn,R0="__reactHandles$"+cn;function uo(e){var t=e[st];if(t)return t;for(var o=e.parentNode;o;){if(t=o[Ct]||o[st]){if(o=t.alternate,t.child!==null||o!==null&&o.child!==null)for(e=Tc(e);e!==null;){if(o=e[st])return o;e=Tc(e)}return t}e=o,o=e.parentNode}return null}function ha(e){return e=e[st]||e[Ct],!e||e.tag!==5&&e.tag!==6&&e.tag!==13&&e.tag!==3?null:e}function zo(e){if(e.tag===5||e.tag===6)return e.stateNode;throw Error(S(33))}function Ks(e){return e[ta]||null}var Mi=[],Mo=-1;function Zt(e){return{current:e}}function $(e){0>Mo||(e.current=Mi[Mo],Mi[Mo]=null,Mo--)}function F(e,t){Mo++,Mi[Mo]=e.current,e.current=t}var Ht={},be=Zt(Ht),Ae=Zt(!1),vo=Ht;function Xo(e,t){var o=e.type.contextTypes;if(!o)return Ht;var n=e.stateNode;if(n&&n.__reactInternalMemoizedUnmaskedChildContext===t)return n.__reactInternalMemoizedMaskedChildContext;var a={},s;for(s in o)a[s]=t[s];return n&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=t,e.__reactInternalMemoizedMaskedChildContext=a),a}function qe(e){return e=e.childContextTypes,e!=null}function ws(){$(Ae),$(be)}function zc(e,t,o){if(be.current!==Ht)throw Error(S(168));F(be,t),F(Ae,o)}function $p(e,t,o){var n=e.stateNode;if(t=t.childContextTypes,typeof n.getChildContext!="function")return o;n=n.getChildContext();for(var a in n)if(!(a in t))throw Error(S(108,yv(e)||"Unknown",a));return Y({},o,n)}function bs(e){return e=(e=e.stateNode)&&e.__reactInternalMemoizedMergedChildContext||Ht,vo=be.current,F(be,e),F(Ae,Ae.current),!0}function Mc(e,t,o){var n=e.stateNode;if(!n)throw Error(S(169));o?(e=$p(e,t,vo),n.__reactInternalMemoizedMergedChildContext=e,$(Ae),$(be),F(be,e)):$(Ae),F(Ae,o)}var ht=null,Qs=!1,Nr=!1;function Wp(e){ht===null?ht=[e]:ht.push(e)}function D0(e){Qs=!0,Wp(e)}function Jt(){if(!Nr&&ht!==null){Nr=!0;var e=0,t=_;try{var o=ht;for(_=1;e<o.length;e++){var n=o[e];do n=n(!0);while(n!==null)}ht=null,Qs=!1}catch(a){throw ht!==null&&(ht=ht.slice(e+1)),gp(Tl,Jt),a}finally{_=t,Nr=!1}}return null}var No=[],Ro=0,ks=null,Cs=0,Be=[],Ue=0,yo=null,gt=1,vt="";function so(e,t){No[Ro++]=Cs,No[Ro++]=ks,ks=e,Cs=t}function Gp(e,t,o){Be[Ue++]=gt,Be[Ue++]=vt,Be[Ue++]=yo,yo=e;var n=gt;e=vt;var a=32-Ze(n)-1;n&=~(1<<a),o+=1;var s=32-Ze(t)+a;if(30<s){var r=a-a%5;s=(n&(1<<r)-1).toString(32),n>>=r,a-=r,gt=1<<32-Ze(t)+a|o<<a|n,vt=s+e}else gt=1<<s|o<<a|n,vt=e}function Il(e){e.return!==null&&(so(e,1),Gp(e,1,0))}function _l(e){for(;e===ks;)ks=No[--Ro],No[Ro]=null,Cs=No[--Ro],No[Ro]=null;for(;e===yo;)yo=Be[--Ue],Be[Ue]=null,vt=Be[--Ue],Be[Ue]=null,gt=Be[--Ue],Be[Ue]=null}var Ne=null,Me=null,G=!1,Xe=null;function Hp(e,t){var o=$e(5,null,null,0);o.elementType="DELETED",o.stateNode=t,o.return=e,t=e.deletions,t===null?(e.deletions=[o],e.flags|=16):t.push(o)}function Nc(e,t){switch(e.tag){case 5:var o=e.type;return t=t.nodeType!==1||o.toLowerCase()!==t.nodeName.toLowerCase()?null:t,t!==null?(e.stateNode=t,Ne=e,Me=Ft(t.firstChild),!0):!1;case 6:return t=e.pendingProps===""||t.nodeType!==3?null:t,t!==null?(e.stateNode=t,Ne=e,Me=null,!0):!1;case 13:return t=t.nodeType!==8?null:t,t!==null?(o=yo!==null?{id:gt,overflow:vt}:null,e.memoizedState={dehydrated:t,treeContext:o,retryLane:1073741824},o=$e(18,null,null,0),o.stateNode=t,o.return=e,e.child=o,Ne=e,Me=null,!0):!1;default:return!1}}function Ni(e){return(e.mode&1)!==0&&(e.flags&128)===0}function Ri(e){if(G){var t=Me;if(t){var o=t;if(!Nc(e,t)){if(Ni(e))throw Error(S(418));t=Ft(o.nextSibling);var n=Ne;t&&Nc(e,t)?Hp(n,o):(e.flags=e.flags&-4097|2,G=!1,Ne=e)}}else{if(Ni(e))throw Error(S(418));e.flags=e.flags&-4097|2,G=!1,Ne=e}}}function Rc(e){for(e=e.return;e!==null&&e.tag!==5&&e.tag!==3&&e.tag!==13;)e=e.return;Ne=e}function Da(e){if(e!==Ne)return!1;if(!G)return Rc(e),G=!0,!1;var t;if((t=e.tag!==3)&&!(t=e.tag!==5)&&(t=e.type,t=t!=="head"&&t!=="body"&&!qi(e.type,e.memoizedProps)),t&&(t=Me)){if(Ni(e))throw Kp(),Error(S(418));for(;t;)Hp(e,t),t=Ft(t.nextSibling)}if(Rc(e),e.tag===13){if(e=e.memoizedState,e=e!==null?e.dehydrated:null,!e)throw Error(S(317));e:{for(e=e.nextSibling,t=0;e;){if(e.nodeType===8){var o=e.data;if(o==="/$"){if(t===0){Me=Ft(e.nextSibling);break e}t--}else o!=="$"&&o!=="$!"&&o!=="$?"||t++}e=e.nextSibling}Me=null}}else Me=Ne?Ft(e.stateNode.nextSibling):null;return!0}function Kp(){for(var e=Me;e;)e=Ft(e.nextSibling)}function Zo(){Me=Ne=null,G=!1}function Fl(e){Xe===null?Xe=[e]:Xe.push(e)}var L0=jt.ReactCurrentBatchConfig;function xn(e,t,o){if(e=o.ref,e!==null&&typeof e!="function"&&typeof e!="object"){if(o._owner){if(o=o._owner,o){if(o.tag!==1)throw Error(S(309));var n=o.stateNode}if(!n)throw Error(S(147,e));var a=n,s=""+e;return t!==null&&t.ref!==null&&typeof t.ref=="function"&&t.ref._stringRef===s?t.ref:(t=function(r){var i=a.refs;r===null?delete i[s]:i[s]=r},t._stringRef=s,t)}if(typeof e!="string")throw Error(S(284));if(!o._owner)throw Error(S(290,e))}return e}function La(e,t){throw e=Object.prototype.toString.call(t),Error(S(31,e==="[object Object]"?"object with keys {"+Object.keys(t).join(", ")+"}":e))}function Dc(e){var t=e._init;return t(e._payload)}function Qp(e){function t(h,f){if(e){var g=h.deletions;g===null?(h.deletions=[f],h.flags|=16):g.push(f)}}function o(h,f){if(!e)return null;for(;f!==null;)t(h,f),f=f.sibling;return null}function n(h,f){for(h=new Map;f!==null;)f.key!==null?h.set(f.key,f):h.set(f.index,f),f=f.sibling;return h}function a(h,f){return h=Wt(h,f),h.index=0,h.sibling=null,h}function s(h,f,g){return h.index=g,e?(g=h.alternate,g!==null?(g=g.index,g<f?(h.flags|=2,f):g):(h.flags|=2,f)):(h.flags|=1048576,f)}function r(h){return e&&h.alternate===null&&(h.flags|=2),h}function i(h,f,g,w){return f===null||f.tag!==6?(f=_r(g,h.mode,w),f.return=h,f):(f=a(f,g),f.return=h,f)}function l(h,f,g,w){var k=g.type;return k===Eo?d(h,f,g.props.children,w,g.key):f!==null&&(f.elementType===k||typeof k=="object"&&k!==null&&k.$$typeof===Mt&&Dc(k)===f.type)?(w=a(f,g.props),w.ref=xn(h,f,g),w.return=h,w):(w=ns(g.type,g.key,g.props,null,h.mode,w),w.ref=xn(h,f,g),w.return=h,w)}function u(h,f,g,w){return f===null||f.tag!==4||f.stateNode.containerInfo!==g.containerInfo||f.stateNode.implementation!==g.implementation?(f=Fr(g,h.mode,w),f.return=h,f):(f=a(f,g.children||[]),f.return=h,f)}function d(h,f,g,w,k){return f===null||f.tag!==7?(f=ho(g,h.mode,w,k),f.return=h,f):(f=a(f,g),f.return=h,f)}function p(h,f,g){if(typeof f=="string"&&f!==""||typeof f=="number")return f=_r(""+f,h.mode,g),f.return=h,f;if(typeof f=="object"&&f!==null){switch(f.$$typeof){case Pa:return g=ns(f.type,f.key,f.props,null,h.mode,g),g.ref=xn(h,null,f),g.return=h,g;case jo:return f=Fr(f,h.mode,g),f.return=h,f;case Mt:var w=f._init;return p(h,w(f._payload),g)}if(Pn(f)||fn(f))return f=ho(f,h.mode,g,null),f.return=h,f;La(h,f)}return null}function m(h,f,g,w){var k=f!==null?f.key:null;if(typeof g=="string"&&g!==""||typeof g=="number")return k!==null?null:i(h,f,""+g,w);if(typeof g=="object"&&g!==null){switch(g.$$typeof){case Pa:return g.key===k?l(h,f,g,w):null;case jo:return g.key===k?u(h,f,g,w):null;case Mt:return k=g._init,m(h,f,k(g._payload),w)}if(Pn(g)||fn(g))return k!==null?null:d(h,f,g,w,null);La(h,g)}return null}function v(h,f,g,w,k){if(typeof w=="string"&&w!==""||typeof w=="number")return h=h.get(g)||null,i(f,h,""+w,k);if(typeof w=="object"&&w!==null){switch(w.$$typeof){case Pa:return h=h.get(w.key===null?g:w.key)||null,l(f,h,w,k);case jo:return h=h.get(w.key===null?g:w.key)||null,u(f,h,w,k);case Mt:var j=w._init;return v(h,f,g,j(w._payload),k)}if(Pn(w)||fn(w))return h=h.get(g)||null,d(f,h,w,k,null);La(f,w)}return null}function x(h,f,g,w){for(var k=null,j=null,A=f,P=f=0,M=null;A!==null&&P<g.length;P++){A.index>P?(M=A,A=null):M=A.sibling;var T=m(h,A,g[P],w);if(T===null){A===null&&(A=M);break}e&&A&&T.alternate===null&&t(h,A),f=s(T,f,P),j===null?k=T:j.sibling=T,j=T,A=M}if(P===g.length)return o(h,A),G&&so(h,P),k;if(A===null){for(;P<g.length;P++)A=p(h,g[P],w),A!==null&&(f=s(A,f,P),j===null?k=A:j.sibling=A,j=A);return G&&so(h,P),k}for(A=n(h,A);P<g.length;P++)M=v(A,h,P,g[P],w),M!==null&&(e&&M.alternate!==null&&A.delete(M.key===null?P:M.key),f=s(M,f,P),j===null?k=M:j.sibling=M,j=M);return e&&A.forEach(function(B){return t(h,B)}),G&&so(h,P),k}function y(h,f,g,w){var k=fn(g);if(typeof k!="function")throw Error(S(150));if(g=k.call(g),g==null)throw Error(S(151));for(var j=k=null,A=f,P=f=0,M=null,T=g.next();A!==null&&!T.done;P++,T=g.next()){A.index>P?(M=A,A=null):M=A.sibling;var B=m(h,A,T.value,w);if(B===null){A===null&&(A=M);break}e&&A&&B.alternate===null&&t(h,A),f=s(B,f,P),j===null?k=B:j.sibling=B,j=B,A=M}if(T.done)return o(h,A),G&&so(h,P),k;if(A===null){for(;!T.done;P++,T=g.next())T=p(h,T.value,w),T!==null&&(f=s(T,f,P),j===null?k=T:j.sibling=T,j=T);return G&&so(h,P),k}for(A=n(h,A);!T.done;P++,T=g.next())T=v(A,h,P,T.value,w),T!==null&&(e&&T.alternate!==null&&A.delete(T.key===null?P:T.key),f=s(T,f,P),j===null?k=T:j.sibling=T,j=T);return e&&A.forEach(function(Ve){return t(h,Ve)}),G&&so(h,P),k}function b(h,f,g,w){if(typeof g=="object"&&g!==null&&g.type===Eo&&g.key===null&&(g=g.props.children),typeof g=="object"&&g!==null){switch(g.$$typeof){case Pa:e:{for(var k=g.key,j=f;j!==null;){if(j.key===k){if(k=g.type,k===Eo){if(j.tag===7){o(h,j.sibling),f=a(j,g.props.children),f.return=h,h=f;break e}}else if(j.elementType===k||typeof k=="object"&&k!==null&&k.$$typeof===Mt&&Dc(k)===j.type){o(h,j.sibling),f=a(j,g.props),f.ref=xn(h,j,g),f.return=h,h=f;break e}o(h,j);break}else t(h,j);j=j.sibling}g.type===Eo?(f=ho(g.props.children,h.mode,w,g.key),f.return=h,h=f):(w=ns(g.type,g.key,g.props,null,h.mode,w),w.ref=xn(h,f,g),w.return=h,h=w)}return r(h);case jo:e:{for(j=g.key;f!==null;){if(f.key===j)if(f.tag===4&&f.stateNode.containerInfo===g.containerInfo&&f.stateNode.implementation===g.implementation){o(h,f.sibling),f=a(f,g.children||[]),f.return=h,h=f;break e}else{o(h,f);break}else t(h,f);f=f.sibling}f=Fr(g,h.mode,w),f.return=h,h=f}return r(h);case Mt:return j=g._init,b(h,f,j(g._payload),w)}if(Pn(g))return x(h,f,g,w);if(fn(g))return y(h,f,g,w);La(h,g)}return typeof g=="string"&&g!==""||typeof g=="number"?(g=""+g,f!==null&&f.tag===6?(o(h,f.sibling),f=a(f,g),f.return=h,h=f):(o(h,f),f=_r(g,h.mode,w),f.return=h,h=f),r(h)):o(h,f)}return b}var Jo=Qp(!0),Yp=Qp(!1),Ss=Zt(null),Ps=null,Do=null,Bl=null;function Ul(){Bl=Do=Ps=null}function $l(e){var t=Ss.current;$(Ss),e._currentValue=t}function Di(e,t,o){for(;e!==null;){var n=e.alternate;if((e.childLanes&t)!==t?(e.childLanes|=t,n!==null&&(n.childLanes|=t)):n!==null&&(n.childLanes&t)!==t&&(n.childLanes|=t),e===o)break;e=e.return}}function Ho(e,t){Ps=e,Bl=Do=null,e=e.dependencies,e!==null&&e.firstContext!==null&&(e.lanes&t&&(Ee=!0),e.firstContext=null)}function Ge(e){var t=e._currentValue;if(Bl!==e)if(e={context:e,memoizedValue:t,next:null},Do===null){if(Ps===null)throw Error(S(308));Do=e,Ps.dependencies={lanes:0,firstContext:e}}else Do=Do.next=e;return t}var co=null;function Wl(e){co===null?co=[e]:co.push(e)}function Xp(e,t,o,n){var a=t.interleaved;return a===null?(o.next=o,Wl(t)):(o.next=a.next,a.next=o),t.interleaved=o,St(e,n)}function St(e,t){e.lanes|=t;var o=e.alternate;for(o!==null&&(o.lanes|=t),o=e,e=e.return;e!==null;)e.childLanes|=t,o=e.alternate,o!==null&&(o.childLanes|=t),o=e,e=e.return;return o.tag===3?o.stateNode:null}var Nt=!1;function Gl(e){e.updateQueue={baseState:e.memoizedState,firstBaseUpdate:null,lastBaseUpdate:null,shared:{pending:null,interleaved:null,lanes:0},effects:null}}function Zp(e,t){e=e.updateQueue,t.updateQueue===e&&(t.updateQueue={baseState:e.baseState,firstBaseUpdate:e.firstBaseUpdate,lastBaseUpdate:e.lastBaseUpdate,shared:e.shared,effects:e.effects})}function xt(e,t){return{eventTime:e,lane:t,tag:0,payload:null,callback:null,next:null}}function Bt(e,t,o){var n=e.updateQueue;if(n===null)return null;if(n=n.shared,V&2){var a=n.pending;return a===null?t.next=t:(t.next=a.next,a.next=t),n.pending=t,St(e,o)}return a=n.interleaved,a===null?(t.next=t,Wl(n)):(t.next=a.next,a.next=t),n.interleaved=t,St(e,o)}function Xa(e,t,o){if(t=t.updateQueue,t!==null&&(t=t.shared,(o&4194240)!==0)){var n=t.lanes;n&=e.pendingLanes,o|=n,t.lanes=o,zl(e,o)}}function Lc(e,t){var o=e.updateQueue,n=e.alternate;if(n!==null&&(n=n.updateQueue,o===n)){var a=null,s=null;if(o=o.firstBaseUpdate,o!==null){do{var r={eventTime:o.eventTime,lane:o.lane,tag:o.tag,payload:o.payload,callback:o.callback,next:null};s===null?a=s=r:s=s.next=r,o=o.next}while(o!==null);s===null?a=s=t:s=s.next=t}else a=s=t;o={baseState:n.baseState,firstBaseUpdate:a,lastBaseUpdate:s,shared:n.shared,effects:n.effects},e.updateQueue=o;return}e=o.lastBaseUpdate,e===null?o.firstBaseUpdate=t:e.next=t,o.lastBaseUpdate=t}function js(e,t,o,n){var a=e.updateQueue;Nt=!1;var s=a.firstBaseUpdate,r=a.lastBaseUpdate,i=a.shared.pending;if(i!==null){a.shared.pending=null;var l=i,u=l.next;l.next=null,r===null?s=u:r.next=u,r=l;var d=e.alternate;d!==null&&(d=d.updateQueue,i=d.lastBaseUpdate,i!==r&&(i===null?d.firstBaseUpdate=u:i.next=u,d.lastBaseUpdate=l))}if(s!==null){var p=a.baseState;r=0,d=u=l=null,i=s;do{var m=i.lane,v=i.eventTime;if((n&m)===m){d!==null&&(d=d.next={eventTime:v,lane:0,tag:i.tag,payload:i.payload,callback:i.callback,next:null});e:{var x=e,y=i;switch(m=t,v=o,y.tag){case 1:if(x=y.payload,typeof x=="function"){p=x.call(v,p,m);break e}p=x;break e;case 3:x.flags=x.flags&-65537|128;case 0:if(x=y.payload,m=typeof x=="function"?x.call(v,p,m):x,m==null)break e;p=Y({},p,m);break e;case 2:Nt=!0}}i.callback!==null&&i.lane!==0&&(e.flags|=64,m=a.effects,m===null?a.effects=[i]:m.push(i))}else v={eventTime:v,lane:m,tag:i.tag,payload:i.payload,callback:i.callback,next:null},d===null?(u=d=v,l=p):d=d.next=v,r|=m;if(i=i.next,i===null){if(i=a.shared.pending,i===null)break;m=i,i=m.next,m.next=null,a.lastBaseUpdate=m,a.shared.pending=null}}while(!0);if(d===null&&(l=p),a.baseState=l,a.firstBaseUpdate=u,a.lastBaseUpdate=d,t=a.shared.interleaved,t!==null){a=t;do r|=a.lane,a=a.next;while(a!==t)}else s===null&&(a.shared.lanes=0);wo|=r,e.lanes=r,e.memoizedState=p}}function Oc(e,t,o){if(e=t.effects,t.effects=null,e!==null)for(t=0;t<e.length;t++){var n=e[t],a=n.callback;if(a!==null){if(n.callback=null,n=o,typeof a!="function")throw Error(S(191,a));a.call(n)}}}var ga={},lt=Zt(ga),oa=Zt(ga),na=Zt(ga);function mo(e){if(e===ga)throw Error(S(174));return e}function Hl(e,t){switch(F(na,t),F(oa,e),F(lt,ga),e=t.nodeType,e){case 9:case 11:t=(t=t.documentElement)?t.namespaceURI:hi(null,"");break;default:e=e===8?t.parentNode:t,t=e.namespaceURI||null,e=e.tagName,t=hi(t,e)}$(lt),F(lt,t)}function en(){$(lt),$(oa),$(na)}function Jp(e){mo(na.current);var t=mo(lt.current),o=hi(t,e.type);t!==o&&(F(oa,e),F(lt,o))}function Kl(e){oa.current===e&&($(lt),$(oa))}var K=Zt(0);function Es(e){for(var t=e;t!==null;){if(t.tag===13){var o=t.memoizedState;if(o!==null&&(o=o.dehydrated,o===null||o.data==="$?"||o.data==="$!"))return t}else if(t.tag===19&&t.memoizedProps.revealOrder!==void 0){if(t.flags&128)return t}else if(t.child!==null){t.child.return=t,t=t.child;continue}if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return null;t=t.return}t.sibling.return=t.return,t=t.sibling}return null}var Rr=[];function Ql(){for(var e=0;e<Rr.length;e++)Rr[e]._workInProgressVersionPrimary=null;Rr.length=0}var Za=jt.ReactCurrentDispatcher,Dr=jt.ReactCurrentBatchConfig,xo=0,Q=null,re=null,de=null,As=!1,Ln=!1,aa=0,O0=0;function ve(){throw Error(S(321))}function Yl(e,t){if(t===null)return!1;for(var o=0;o<t.length&&o<e.length;o++)if(!et(e[o],t[o]))return!1;return!0}function Xl(e,t,o,n,a,s){if(xo=s,Q=t,t.memoizedState=null,t.updateQueue=null,t.lanes=0,Za.current=e===null||e.memoizedState===null?F0:B0,e=o(n,a),Ln){s=0;do{if(Ln=!1,aa=0,25<=s)throw Error(S(301));s+=1,de=re=null,t.updateQueue=null,Za.current=U0,e=o(n,a)}while(Ln)}if(Za.current=qs,t=re!==null&&re.next!==null,xo=0,de=re=Q=null,As=!1,t)throw Error(S(300));return e}function Zl(){var e=aa!==0;return aa=0,e}function at(){var e={memoizedState:null,baseState:null,baseQueue:null,queue:null,next:null};return de===null?Q.memoizedState=de=e:de=de.next=e,de}function He(){if(re===null){var e=Q.alternate;e=e!==null?e.memoizedState:null}else e=re.next;var t=de===null?Q.memoizedState:de.next;if(t!==null)de=t,re=e;else{if(e===null)throw Error(S(310));re=e,e={memoizedState:re.memoizedState,baseState:re.baseState,baseQueue:re.baseQueue,queue:re.queue,next:null},de===null?Q.memoizedState=de=e:de=de.next=e}return de}function sa(e,t){return typeof t=="function"?t(e):t}function Lr(e){var t=He(),o=t.queue;if(o===null)throw Error(S(311));o.lastRenderedReducer=e;var n=re,a=n.baseQueue,s=o.pending;if(s!==null){if(a!==null){var r=a.next;a.next=s.next,s.next=r}n.baseQueue=a=s,o.pending=null}if(a!==null){s=a.next,n=n.baseState;var i=r=null,l=null,u=s;do{var d=u.lane;if((xo&d)===d)l!==null&&(l=l.next={lane:0,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null}),n=u.hasEagerState?u.eagerState:e(n,u.action);else{var p={lane:d,action:u.action,hasEagerState:u.hasEagerState,eagerState:u.eagerState,next:null};l===null?(i=l=p,r=n):l=l.next=p,Q.lanes|=d,wo|=d}u=u.next}while(u!==null&&u!==s);l===null?r=n:l.next=i,et(n,t.memoizedState)||(Ee=!0),t.memoizedState=n,t.baseState=r,t.baseQueue=l,o.lastRenderedState=n}if(e=o.interleaved,e!==null){a=e;do s=a.lane,Q.lanes|=s,wo|=s,a=a.next;while(a!==e)}else a===null&&(o.lanes=0);return[t.memoizedState,o.dispatch]}function Or(e){var t=He(),o=t.queue;if(o===null)throw Error(S(311));o.lastRenderedReducer=e;var n=o.dispatch,a=o.pending,s=t.memoizedState;if(a!==null){o.pending=null;var r=a=a.next;do s=e(s,r.action),r=r.next;while(r!==a);et(s,t.memoizedState)||(Ee=!0),t.memoizedState=s,t.baseQueue===null&&(t.baseState=s),o.lastRenderedState=s}return[s,n]}function ef(){}function tf(e,t){var o=Q,n=He(),a=t(),s=!et(n.memoizedState,a);if(s&&(n.memoizedState=a,Ee=!0),n=n.queue,Jl(af.bind(null,o,n,e),[e]),n.getSnapshot!==t||s||de!==null&&de.memoizedState.tag&1){if(o.flags|=2048,ra(9,nf.bind(null,o,n,a,t),void 0,null),me===null)throw Error(S(349));xo&30||of(o,t,a)}return a}function of(e,t,o){e.flags|=16384,e={getSnapshot:t,value:o},t=Q.updateQueue,t===null?(t={lastEffect:null,stores:null},Q.updateQueue=t,t.stores=[e]):(o=t.stores,o===null?t.stores=[e]:o.push(e))}function nf(e,t,o,n){t.value=o,t.getSnapshot=n,sf(t)&&rf(e)}function af(e,t,o){return o(function(){sf(t)&&rf(e)})}function sf(e){var t=e.getSnapshot;e=e.value;try{var o=t();return!et(e,o)}catch{return!0}}function rf(e){var t=St(e,1);t!==null&&Je(t,e,1,-1)}function Vc(e){var t=at();return typeof e=="function"&&(e=e()),t.memoizedState=t.baseState=e,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:sa,lastRenderedState:e},t.queue=e,e=e.dispatch=_0.bind(null,Q,e),[t.memoizedState,e]}function ra(e,t,o,n){return e={tag:e,create:t,destroy:o,deps:n,next:null},t=Q.updateQueue,t===null?(t={lastEffect:null,stores:null},Q.updateQueue=t,t.lastEffect=e.next=e):(o=t.lastEffect,o===null?t.lastEffect=e.next=e:(n=o.next,o.next=e,e.next=n,t.lastEffect=e)),e}function lf(){return He().memoizedState}function Ja(e,t,o,n){var a=at();Q.flags|=e,a.memoizedState=ra(1|t,o,void 0,n===void 0?null:n)}function Ys(e,t,o,n){var a=He();n=n===void 0?null:n;var s=void 0;if(re!==null){var r=re.memoizedState;if(s=r.destroy,n!==null&&Yl(n,r.deps)){a.memoizedState=ra(t,o,s,n);return}}Q.flags|=e,a.memoizedState=ra(1|t,o,s,n)}function Ic(e,t){return Ja(8390656,8,e,t)}function Jl(e,t){return Ys(2048,8,e,t)}function uf(e,t){return Ys(4,2,e,t)}function cf(e,t){return Ys(4,4,e,t)}function df(e,t){if(typeof t=="function")return e=e(),t(e),function(){t(null)};if(t!=null)return e=e(),t.current=e,function(){t.current=null}}function mf(e,t,o){return o=o!=null?o.concat([e]):null,Ys(4,4,df.bind(null,t,e),o)}function eu(){}function pf(e,t){var o=He();t=t===void 0?null:t;var n=o.memoizedState;return n!==null&&t!==null&&Yl(t,n[1])?n[0]:(o.memoizedState=[e,t],e)}function ff(e,t){var o=He();t=t===void 0?null:t;var n=o.memoizedState;return n!==null&&t!==null&&Yl(t,n[1])?n[0]:(e=e(),o.memoizedState=[e,t],e)}function hf(e,t,o){return xo&21?(et(o,t)||(o=xp(),Q.lanes|=o,wo|=o,e.baseState=!0),t):(e.baseState&&(e.baseState=!1,Ee=!0),e.memoizedState=o)}function V0(e,t){var o=_;_=o!==0&&4>o?o:4,e(!0);var n=Dr.transition;Dr.transition={};try{e(!1),t()}finally{_=o,Dr.transition=n}}function gf(){return He().memoizedState}function I0(e,t,o){var n=$t(e);if(o={lane:n,action:o,hasEagerState:!1,eagerState:null,next:null},vf(e))yf(t,o);else if(o=Xp(e,t,o,n),o!==null){var a=Ce();Je(o,e,n,a),xf(o,t,n)}}function _0(e,t,o){var n=$t(e),a={lane:n,action:o,hasEagerState:!1,eagerState:null,next:null};if(vf(e))yf(t,a);else{var s=e.alternate;if(e.lanes===0&&(s===null||s.lanes===0)&&(s=t.lastRenderedReducer,s!==null))try{var r=t.lastRenderedState,i=s(r,o);if(a.hasEagerState=!0,a.eagerState=i,et(i,r)){var l=t.interleaved;l===null?(a.next=a,Wl(t)):(a.next=l.next,l.next=a),t.interleaved=a;return}}catch{}finally{}o=Xp(e,t,a,n),o!==null&&(a=Ce(),Je(o,e,n,a),xf(o,t,n))}}function vf(e){var t=e.alternate;return e===Q||t!==null&&t===Q}function yf(e,t){Ln=As=!0;var o=e.pending;o===null?t.next=t:(t.next=o.next,o.next=t),e.pending=t}function xf(e,t,o){if(o&4194240){var n=t.lanes;n&=e.pendingLanes,o|=n,t.lanes=o,zl(e,o)}}var qs={readContext:Ge,useCallback:ve,useContext:ve,useEffect:ve,useImperativeHandle:ve,useInsertionEffect:ve,useLayoutEffect:ve,useMemo:ve,useReducer:ve,useRef:ve,useState:ve,useDebugValue:ve,useDeferredValue:ve,useTransition:ve,useMutableSource:ve,useSyncExternalStore:ve,useId:ve,unstable_isNewReconciler:!1},F0={readContext:Ge,useCallback:function(e,t){return at().memoizedState=[e,t===void 0?null:t],e},useContext:Ge,useEffect:Ic,useImperativeHandle:function(e,t,o){return o=o!=null?o.concat([e]):null,Ja(4194308,4,df.bind(null,t,e),o)},useLayoutEffect:function(e,t){return Ja(4194308,4,e,t)},useInsertionEffect:function(e,t){return Ja(4,2,e,t)},useMemo:function(e,t){var o=at();return t=t===void 0?null:t,e=e(),o.memoizedState=[e,t],e},useReducer:function(e,t,o){var n=at();return t=o!==void 0?o(t):t,n.memoizedState=n.baseState=t,e={pending:null,interleaved:null,lanes:0,dispatch:null,lastRenderedReducer:e,lastRenderedState:t},n.queue=e,e=e.dispatch=I0.bind(null,Q,e),[n.memoizedState,e]},useRef:function(e){var t=at();return e={current:e},t.memoizedState=e},useState:Vc,useDebugValue:eu,useDeferredValue:function(e){return at().memoizedState=e},useTransition:function(){var e=Vc(!1),t=e[0];return e=V0.bind(null,e[1]),at().memoizedState=e,[t,e]},useMutableSource:function(){},useSyncExternalStore:function(e,t,o){var n=Q,a=at();if(G){if(o===void 0)throw Error(S(407));o=o()}else{if(o=t(),me===null)throw Error(S(349));xo&30||of(n,t,o)}a.memoizedState=o;var s={value:o,getSnapshot:t};return a.queue=s,Ic(af.bind(null,n,s,e),[e]),n.flags|=2048,ra(9,nf.bind(null,n,s,o,t),void 0,null),o},useId:function(){var e=at(),t=me.identifierPrefix;if(G){var o=vt,n=gt;o=(n&~(1<<32-Ze(n)-1)).toString(32)+o,t=":"+t+"R"+o,o=aa++,0<o&&(t+="H"+o.toString(32)),t+=":"}else o=O0++,t=":"+t+"r"+o.toString(32)+":";return e.memoizedState=t},unstable_isNewReconciler:!1},B0={readContext:Ge,useCallback:pf,useContext:Ge,useEffect:Jl,useImperativeHandle:mf,useInsertionEffect:uf,useLayoutEffect:cf,useMemo:ff,useReducer:Lr,useRef:lf,useState:function(){return Lr(sa)},useDebugValue:eu,useDeferredValue:function(e){var t=He();return hf(t,re.memoizedState,e)},useTransition:function(){var e=Lr(sa)[0],t=He().memoizedState;return[e,t]},useMutableSource:ef,useSyncExternalStore:tf,useId:gf,unstable_isNewReconciler:!1},U0={readContext:Ge,useCallback:pf,useContext:Ge,useEffect:Jl,useImperativeHandle:mf,useInsertionEffect:uf,useLayoutEffect:cf,useMemo:ff,useReducer:Or,useRef:lf,useState:function(){return Or(sa)},useDebugValue:eu,useDeferredValue:function(e){var t=He();return re===null?t.memoizedState=e:hf(t,re.memoizedState,e)},useTransition:function(){var e=Or(sa)[0],t=He().memoizedState;return[e,t]},useMutableSource:ef,useSyncExternalStore:tf,useId:gf,unstable_isNewReconciler:!1};function Qe(e,t){if(e&&e.defaultProps){t=Y({},t),e=e.defaultProps;for(var o in e)t[o]===void 0&&(t[o]=e[o]);return t}return t}function Li(e,t,o,n){t=e.memoizedState,o=o(n,t),o=o==null?t:Y({},t,o),e.memoizedState=o,e.lanes===0&&(e.updateQueue.baseState=o)}var Xs={isMounted:function(e){return(e=e._reactInternals)?Co(e)===e:!1},enqueueSetState:function(e,t,o){e=e._reactInternals;var n=Ce(),a=$t(e),s=xt(n,a);s.payload=t,o!=null&&(s.callback=o),t=Bt(e,s,a),t!==null&&(Je(t,e,a,n),Xa(t,e,a))},enqueueReplaceState:function(e,t,o){e=e._reactInternals;var n=Ce(),a=$t(e),s=xt(n,a);s.tag=1,s.payload=t,o!=null&&(s.callback=o),t=Bt(e,s,a),t!==null&&(Je(t,e,a,n),Xa(t,e,a))},enqueueForceUpdate:function(e,t){e=e._reactInternals;var o=Ce(),n=$t(e),a=xt(o,n);a.tag=2,t!=null&&(a.callback=t),t=Bt(e,a,n),t!==null&&(Je(t,e,n,o),Xa(t,e,n))}};function _c(e,t,o,n,a,s,r){return e=e.stateNode,typeof e.shouldComponentUpdate=="function"?e.shouldComponentUpdate(n,s,r):t.prototype&&t.prototype.isPureReactComponent?!Zn(o,n)||!Zn(a,s):!0}function wf(e,t,o){var n=!1,a=Ht,s=t.contextType;return typeof s=="object"&&s!==null?s=Ge(s):(a=qe(t)?vo:be.current,n=t.contextTypes,s=(n=n!=null)?Xo(e,a):Ht),t=new t(o,s),e.memoizedState=t.state!==null&&t.state!==void 0?t.state:null,t.updater=Xs,e.stateNode=t,t._reactInternals=e,n&&(e=e.stateNode,e.__reactInternalMemoizedUnmaskedChildContext=a,e.__reactInternalMemoizedMaskedChildContext=s),t}function Fc(e,t,o,n){e=t.state,typeof t.componentWillReceiveProps=="function"&&t.componentWillReceiveProps(o,n),typeof t.UNSAFE_componentWillReceiveProps=="function"&&t.UNSAFE_componentWillReceiveProps(o,n),t.state!==e&&Xs.enqueueReplaceState(t,t.state,null)}function Oi(e,t,o,n){var a=e.stateNode;a.props=o,a.state=e.memoizedState,a.refs={},Gl(e);var s=t.contextType;typeof s=="object"&&s!==null?a.context=Ge(s):(s=qe(t)?vo:be.current,a.context=Xo(e,s)),a.state=e.memoizedState,s=t.getDerivedStateFromProps,typeof s=="function"&&(Li(e,t,s,o),a.state=e.memoizedState),typeof t.getDerivedStateFromProps=="function"||typeof a.getSnapshotBeforeUpdate=="function"||typeof a.UNSAFE_componentWillMount!="function"&&typeof a.componentWillMount!="function"||(t=a.state,typeof a.componentWillMount=="function"&&a.componentWillMount(),typeof a.UNSAFE_componentWillMount=="function"&&a.UNSAFE_componentWillMount(),t!==a.state&&Xs.enqueueReplaceState(a,a.state,null),js(e,o,a,n),a.state=e.memoizedState),typeof a.componentDidMount=="function"&&(e.flags|=4194308)}function tn(e,t){try{var o="",n=t;do o+=vv(n),n=n.return;while(n);var a=o}catch(s){a=`
Error generating stack: `+s.message+`
`+s.stack}return{value:e,source:t,stack:a,digest:null}}function Vr(e,t,o){return{value:e,source:null,stack:o??null,digest:t??null}}function Vi(e,t){try{console.error(t.value)}catch(o){setTimeout(function(){throw o})}}var $0=typeof WeakMap=="function"?WeakMap:Map;function bf(e,t,o){o=xt(-1,o),o.tag=3,o.payload={element:null};var n=t.value;return o.callback=function(){zs||(zs=!0,Ki=n),Vi(e,t)},o}function kf(e,t,o){o=xt(-1,o),o.tag=3;var n=e.type.getDerivedStateFromError;if(typeof n=="function"){var a=t.value;o.payload=function(){return n(a)},o.callback=function(){Vi(e,t)}}var s=e.stateNode;return s!==null&&typeof s.componentDidCatch=="function"&&(o.callback=function(){Vi(e,t),typeof n!="function"&&(Ut===null?Ut=new Set([this]):Ut.add(this));var r=t.stack;this.componentDidCatch(t.value,{componentStack:r!==null?r:""})}),o}function Bc(e,t,o){var n=e.pingCache;if(n===null){n=e.pingCache=new $0;var a=new Set;n.set(t,a)}else a=n.get(t),a===void 0&&(a=new Set,n.set(t,a));a.has(o)||(a.add(o),e=ay.bind(null,e,t,o),t.then(e,e))}function Uc(e){do{var t;if((t=e.tag===13)&&(t=e.memoizedState,t=t!==null?t.dehydrated!==null:!0),t)return e;e=e.return}while(e!==null);return null}function $c(e,t,o,n,a){return e.mode&1?(e.flags|=65536,e.lanes=a,e):(e===t?e.flags|=65536:(e.flags|=128,o.flags|=131072,o.flags&=-52805,o.tag===1&&(o.alternate===null?o.tag=17:(t=xt(-1,1),t.tag=2,Bt(o,t,1))),o.lanes|=1),e)}var W0=jt.ReactCurrentOwner,Ee=!1;function ke(e,t,o,n){t.child=e===null?Yp(t,null,o,n):Jo(t,e.child,o,n)}function Wc(e,t,o,n,a){o=o.render;var s=t.ref;return Ho(t,a),n=Xl(e,t,o,n,s,a),o=Zl(),e!==null&&!Ee?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~a,Pt(e,t,a)):(G&&o&&Il(t),t.flags|=1,ke(e,t,n,a),t.child)}function Gc(e,t,o,n,a){if(e===null){var s=o.type;return typeof s=="function"&&!lu(s)&&s.defaultProps===void 0&&o.compare===null&&o.defaultProps===void 0?(t.tag=15,t.type=s,Cf(e,t,s,n,a)):(e=ns(o.type,null,n,t,t.mode,a),e.ref=t.ref,e.return=t,t.child=e)}if(s=e.child,!(e.lanes&a)){var r=s.memoizedProps;if(o=o.compare,o=o!==null?o:Zn,o(r,n)&&e.ref===t.ref)return Pt(e,t,a)}return t.flags|=1,e=Wt(s,n),e.ref=t.ref,e.return=t,t.child=e}function Cf(e,t,o,n,a){if(e!==null){var s=e.memoizedProps;if(Zn(s,n)&&e.ref===t.ref)if(Ee=!1,t.pendingProps=n=s,(e.lanes&a)!==0)e.flags&131072&&(Ee=!0);else return t.lanes=e.lanes,Pt(e,t,a)}return Ii(e,t,o,n,a)}function Sf(e,t,o){var n=t.pendingProps,a=n.children,s=e!==null?e.memoizedState:null;if(n.mode==="hidden")if(!(t.mode&1))t.memoizedState={baseLanes:0,cachePool:null,transitions:null},F(Oo,ze),ze|=o;else{if(!(o&1073741824))return e=s!==null?s.baseLanes|o:o,t.lanes=t.childLanes=1073741824,t.memoizedState={baseLanes:e,cachePool:null,transitions:null},t.updateQueue=null,F(Oo,ze),ze|=e,null;t.memoizedState={baseLanes:0,cachePool:null,transitions:null},n=s!==null?s.baseLanes:o,F(Oo,ze),ze|=n}else s!==null?(n=s.baseLanes|o,t.memoizedState=null):n=o,F(Oo,ze),ze|=n;return ke(e,t,a,o),t.child}function Pf(e,t){var o=t.ref;(e===null&&o!==null||e!==null&&e.ref!==o)&&(t.flags|=512,t.flags|=2097152)}function Ii(e,t,o,n,a){var s=qe(o)?vo:be.current;return s=Xo(t,s),Ho(t,a),o=Xl(e,t,o,n,s,a),n=Zl(),e!==null&&!Ee?(t.updateQueue=e.updateQueue,t.flags&=-2053,e.lanes&=~a,Pt(e,t,a)):(G&&n&&Il(t),t.flags|=1,ke(e,t,o,a),t.child)}function Hc(e,t,o,n,a){if(qe(o)){var s=!0;bs(t)}else s=!1;if(Ho(t,a),t.stateNode===null)es(e,t),wf(t,o,n),Oi(t,o,n,a),n=!0;else if(e===null){var r=t.stateNode,i=t.memoizedProps;r.props=i;var l=r.context,u=o.contextType;typeof u=="object"&&u!==null?u=Ge(u):(u=qe(o)?vo:be.current,u=Xo(t,u));var d=o.getDerivedStateFromProps,p=typeof d=="function"||typeof r.getSnapshotBeforeUpdate=="function";p||typeof r.UNSAFE_componentWillReceiveProps!="function"&&typeof r.componentWillReceiveProps!="function"||(i!==n||l!==u)&&Fc(t,r,n,u),Nt=!1;var m=t.memoizedState;r.state=m,js(t,n,r,a),l=t.memoizedState,i!==n||m!==l||Ae.current||Nt?(typeof d=="function"&&(Li(t,o,d,n),l=t.memoizedState),(i=Nt||_c(t,o,i,n,m,l,u))?(p||typeof r.UNSAFE_componentWillMount!="function"&&typeof r.componentWillMount!="function"||(typeof r.componentWillMount=="function"&&r.componentWillMount(),typeof r.UNSAFE_componentWillMount=="function"&&r.UNSAFE_componentWillMount()),typeof r.componentDidMount=="function"&&(t.flags|=4194308)):(typeof r.componentDidMount=="function"&&(t.flags|=4194308),t.memoizedProps=n,t.memoizedState=l),r.props=n,r.state=l,r.context=u,n=i):(typeof r.componentDidMount=="function"&&(t.flags|=4194308),n=!1)}else{r=t.stateNode,Zp(e,t),i=t.memoizedProps,u=t.type===t.elementType?i:Qe(t.type,i),r.props=u,p=t.pendingProps,m=r.context,l=o.contextType,typeof l=="object"&&l!==null?l=Ge(l):(l=qe(o)?vo:be.current,l=Xo(t,l));var v=o.getDerivedStateFromProps;(d=typeof v=="function"||typeof r.getSnapshotBeforeUpdate=="function")||typeof r.UNSAFE_componentWillReceiveProps!="function"&&typeof r.componentWillReceiveProps!="function"||(i!==p||m!==l)&&Fc(t,r,n,l),Nt=!1,m=t.memoizedState,r.state=m,js(t,n,r,a);var x=t.memoizedState;i!==p||m!==x||Ae.current||Nt?(typeof v=="function"&&(Li(t,o,v,n),x=t.memoizedState),(u=Nt||_c(t,o,u,n,m,x,l)||!1)?(d||typeof r.UNSAFE_componentWillUpdate!="function"&&typeof r.componentWillUpdate!="function"||(typeof r.componentWillUpdate=="function"&&r.componentWillUpdate(n,x,l),typeof r.UNSAFE_componentWillUpdate=="function"&&r.UNSAFE_componentWillUpdate(n,x,l)),typeof r.componentDidUpdate=="function"&&(t.flags|=4),typeof r.getSnapshotBeforeUpdate=="function"&&(t.flags|=1024)):(typeof r.componentDidUpdate!="function"||i===e.memoizedProps&&m===e.memoizedState||(t.flags|=4),typeof r.getSnapshotBeforeUpdate!="function"||i===e.memoizedProps&&m===e.memoizedState||(t.flags|=1024),t.memoizedProps=n,t.memoizedState=x),r.props=n,r.state=x,r.context=l,n=u):(typeof r.componentDidUpdate!="function"||i===e.memoizedProps&&m===e.memoizedState||(t.flags|=4),typeof r.getSnapshotBeforeUpdate!="function"||i===e.memoizedProps&&m===e.memoizedState||(t.flags|=1024),n=!1)}return _i(e,t,o,n,s,a)}function _i(e,t,o,n,a,s){Pf(e,t);var r=(t.flags&128)!==0;if(!n&&!r)return a&&Mc(t,o,!1),Pt(e,t,s);n=t.stateNode,W0.current=t;var i=r&&typeof o.getDerivedStateFromError!="function"?null:n.render();return t.flags|=1,e!==null&&r?(t.child=Jo(t,e.child,null,s),t.child=Jo(t,null,i,s)):ke(e,t,i,s),t.memoizedState=n.state,a&&Mc(t,o,!0),t.child}function jf(e){var t=e.stateNode;t.pendingContext?zc(e,t.pendingContext,t.pendingContext!==t.context):t.context&&zc(e,t.context,!1),Hl(e,t.containerInfo)}function Kc(e,t,o,n,a){return Zo(),Fl(a),t.flags|=256,ke(e,t,o,n),t.child}var Fi={dehydrated:null,treeContext:null,retryLane:0};function Bi(e){return{baseLanes:e,cachePool:null,transitions:null}}function Ef(e,t,o){var n=t.pendingProps,a=K.current,s=!1,r=(t.flags&128)!==0,i;if((i=r)||(i=e!==null&&e.memoizedState===null?!1:(a&2)!==0),i?(s=!0,t.flags&=-129):(e===null||e.memoizedState!==null)&&(a|=1),F(K,a&1),e===null)return Ri(t),e=t.memoizedState,e!==null&&(e=e.dehydrated,e!==null)?(t.mode&1?e.data==="$!"?t.lanes=8:t.lanes=1073741824:t.lanes=1,null):(r=n.children,e=n.fallback,s?(n=t.mode,s=t.child,r={mode:"hidden",children:r},!(n&1)&&s!==null?(s.childLanes=0,s.pendingProps=r):s=er(r,n,0,null),e=ho(e,n,o,null),s.return=t,e.return=t,s.sibling=e,t.child=s,t.child.memoizedState=Bi(o),t.memoizedState=Fi,e):tu(t,r));if(a=e.memoizedState,a!==null&&(i=a.dehydrated,i!==null))return G0(e,t,r,n,i,a,o);if(s){s=n.fallback,r=t.mode,a=e.child,i=a.sibling;var l={mode:"hidden",children:n.children};return!(r&1)&&t.child!==a?(n=t.child,n.childLanes=0,n.pendingProps=l,t.deletions=null):(n=Wt(a,l),n.subtreeFlags=a.subtreeFlags&14680064),i!==null?s=Wt(i,s):(s=ho(s,r,o,null),s.flags|=2),s.return=t,n.return=t,n.sibling=s,t.child=n,n=s,s=t.child,r=e.child.memoizedState,r=r===null?Bi(o):{baseLanes:r.baseLanes|o,cachePool:null,transitions:r.transitions},s.memoizedState=r,s.childLanes=e.childLanes&~o,t.memoizedState=Fi,n}return s=e.child,e=s.sibling,n=Wt(s,{mode:"visible",children:n.children}),!(t.mode&1)&&(n.lanes=o),n.return=t,n.sibling=null,e!==null&&(o=t.deletions,o===null?(t.deletions=[e],t.flags|=16):o.push(e)),t.child=n,t.memoizedState=null,n}function tu(e,t){return t=er({mode:"visible",children:t},e.mode,0,null),t.return=e,e.child=t}function Oa(e,t,o,n){return n!==null&&Fl(n),Jo(t,e.child,null,o),e=tu(t,t.pendingProps.children),e.flags|=2,t.memoizedState=null,e}function G0(e,t,o,n,a,s,r){if(o)return t.flags&256?(t.flags&=-257,n=Vr(Error(S(422))),Oa(e,t,r,n)):t.memoizedState!==null?(t.child=e.child,t.flags|=128,null):(s=n.fallback,a=t.mode,n=er({mode:"visible",children:n.children},a,0,null),s=ho(s,a,r,null),s.flags|=2,n.return=t,s.return=t,n.sibling=s,t.child=n,t.mode&1&&Jo(t,e.child,null,r),t.child.memoizedState=Bi(r),t.memoizedState=Fi,s);if(!(t.mode&1))return Oa(e,t,r,null);if(a.data==="$!"){if(n=a.nextSibling&&a.nextSibling.dataset,n)var i=n.dgst;return n=i,s=Error(S(419)),n=Vr(s,n,void 0),Oa(e,t,r,n)}if(i=(r&e.childLanes)!==0,Ee||i){if(n=me,n!==null){switch(r&-r){case 4:a=2;break;case 16:a=8;break;case 64:case 128:case 256:case 512:case 1024:case 2048:case 4096:case 8192:case 16384:case 32768:case 65536:case 131072:case 262144:case 524288:case 1048576:case 2097152:case 4194304:case 8388608:case 16777216:case 33554432:case 67108864:a=32;break;case 536870912:a=268435456;break;default:a=0}a=a&(n.suspendedLanes|r)?0:a,a!==0&&a!==s.retryLane&&(s.retryLane=a,St(e,a),Je(n,e,a,-1))}return iu(),n=Vr(Error(S(421))),Oa(e,t,r,n)}return a.data==="$?"?(t.flags|=128,t.child=e.child,t=sy.bind(null,e),a._reactRetry=t,null):(e=s.treeContext,Me=Ft(a.nextSibling),Ne=t,G=!0,Xe=null,e!==null&&(Be[Ue++]=gt,Be[Ue++]=vt,Be[Ue++]=yo,gt=e.id,vt=e.overflow,yo=t),t=tu(t,n.children),t.flags|=4096,t)}function Qc(e,t,o){e.lanes|=t;var n=e.alternate;n!==null&&(n.lanes|=t),Di(e.return,t,o)}function Ir(e,t,o,n,a){var s=e.memoizedState;s===null?e.memoizedState={isBackwards:t,rendering:null,renderingStartTime:0,last:n,tail:o,tailMode:a}:(s.isBackwards=t,s.rendering=null,s.renderingStartTime=0,s.last=n,s.tail=o,s.tailMode=a)}function Af(e,t,o){var n=t.pendingProps,a=n.revealOrder,s=n.tail;if(ke(e,t,n.children,o),n=K.current,n&2)n=n&1|2,t.flags|=128;else{if(e!==null&&e.flags&128)e:for(e=t.child;e!==null;){if(e.tag===13)e.memoizedState!==null&&Qc(e,o,t);else if(e.tag===19)Qc(e,o,t);else if(e.child!==null){e.child.return=e,e=e.child;continue}if(e===t)break e;for(;e.sibling===null;){if(e.return===null||e.return===t)break e;e=e.return}e.sibling.return=e.return,e=e.sibling}n&=1}if(F(K,n),!(t.mode&1))t.memoizedState=null;else switch(a){case"forwards":for(o=t.child,a=null;o!==null;)e=o.alternate,e!==null&&Es(e)===null&&(a=o),o=o.sibling;o=a,o===null?(a=t.child,t.child=null):(a=o.sibling,o.sibling=null),Ir(t,!1,a,o,s);break;case"backwards":for(o=null,a=t.child,t.child=null;a!==null;){if(e=a.alternate,e!==null&&Es(e)===null){t.child=a;break}e=a.sibling,a.sibling=o,o=a,a=e}Ir(t,!0,o,null,s);break;case"together":Ir(t,!1,null,null,void 0);break;default:t.memoizedState=null}return t.child}function es(e,t){!(t.mode&1)&&e!==null&&(e.alternate=null,t.alternate=null,t.flags|=2)}function Pt(e,t,o){if(e!==null&&(t.dependencies=e.dependencies),wo|=t.lanes,!(o&t.childLanes))return null;if(e!==null&&t.child!==e.child)throw Error(S(153));if(t.child!==null){for(e=t.child,o=Wt(e,e.pendingProps),t.child=o,o.return=t;e.sibling!==null;)e=e.sibling,o=o.sibling=Wt(e,e.pendingProps),o.return=t;o.sibling=null}return t.child}function H0(e,t,o){switch(t.tag){case 3:jf(t),Zo();break;case 5:Jp(t);break;case 1:qe(t.type)&&bs(t);break;case 4:Hl(t,t.stateNode.containerInfo);break;case 10:var n=t.type._context,a=t.memoizedProps.value;F(Ss,n._currentValue),n._currentValue=a;break;case 13:if(n=t.memoizedState,n!==null)return n.dehydrated!==null?(F(K,K.current&1),t.flags|=128,null):o&t.child.childLanes?Ef(e,t,o):(F(K,K.current&1),e=Pt(e,t,o),e!==null?e.sibling:null);F(K,K.current&1);break;case 19:if(n=(o&t.childLanes)!==0,e.flags&128){if(n)return Af(e,t,o);t.flags|=128}if(a=t.memoizedState,a!==null&&(a.rendering=null,a.tail=null,a.lastEffect=null),F(K,K.current),n)break;return null;case 22:case 23:return t.lanes=0,Sf(e,t,o)}return Pt(e,t,o)}var qf,Ui,Tf,zf;qf=function(e,t){for(var o=t.child;o!==null;){if(o.tag===5||o.tag===6)e.appendChild(o.stateNode);else if(o.tag!==4&&o.child!==null){o.child.return=o,o=o.child;continue}if(o===t)break;for(;o.sibling===null;){if(o.return===null||o.return===t)return;o=o.return}o.sibling.return=o.return,o=o.sibling}};Ui=function(){};Tf=function(e,t,o,n){var a=e.memoizedProps;if(a!==n){e=t.stateNode,mo(lt.current);var s=null;switch(o){case"input":a=di(e,a),n=di(e,n),s=[];break;case"select":a=Y({},a,{value:void 0}),n=Y({},n,{value:void 0}),s=[];break;case"textarea":a=fi(e,a),n=fi(e,n),s=[];break;default:typeof a.onClick!="function"&&typeof n.onClick=="function"&&(e.onclick=xs)}gi(o,n);var r;o=null;for(u in a)if(!n.hasOwnProperty(u)&&a.hasOwnProperty(u)&&a[u]!=null)if(u==="style"){var i=a[u];for(r in i)i.hasOwnProperty(r)&&(o||(o={}),o[r]="")}else u!=="dangerouslySetInnerHTML"&&u!=="children"&&u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&u!=="autoFocus"&&(Wn.hasOwnProperty(u)?s||(s=[]):(s=s||[]).push(u,null));for(u in n){var l=n[u];if(i=a!=null?a[u]:void 0,n.hasOwnProperty(u)&&l!==i&&(l!=null||i!=null))if(u==="style")if(i){for(r in i)!i.hasOwnProperty(r)||l&&l.hasOwnProperty(r)||(o||(o={}),o[r]="");for(r in l)l.hasOwnProperty(r)&&i[r]!==l[r]&&(o||(o={}),o[r]=l[r])}else o||(s||(s=[]),s.push(u,o)),o=l;else u==="dangerouslySetInnerHTML"?(l=l?l.__html:void 0,i=i?i.__html:void 0,l!=null&&i!==l&&(s=s||[]).push(u,l)):u==="children"?typeof l!="string"&&typeof l!="number"||(s=s||[]).push(u,""+l):u!=="suppressContentEditableWarning"&&u!=="suppressHydrationWarning"&&(Wn.hasOwnProperty(u)?(l!=null&&u==="onScroll"&&U("scroll",e),s||i===l||(s=[])):(s=s||[]).push(u,l))}o&&(s=s||[]).push("style",o);var u=s;(t.updateQueue=u)&&(t.flags|=4)}};zf=function(e,t,o,n){o!==n&&(t.flags|=4)};function wn(e,t){if(!G)switch(e.tailMode){case"hidden":t=e.tail;for(var o=null;t!==null;)t.alternate!==null&&(o=t),t=t.sibling;o===null?e.tail=null:o.sibling=null;break;case"collapsed":o=e.tail;for(var n=null;o!==null;)o.alternate!==null&&(n=o),o=o.sibling;n===null?t||e.tail===null?e.tail=null:e.tail.sibling=null:n.sibling=null}}function ye(e){var t=e.alternate!==null&&e.alternate.child===e.child,o=0,n=0;if(t)for(var a=e.child;a!==null;)o|=a.lanes|a.childLanes,n|=a.subtreeFlags&14680064,n|=a.flags&14680064,a.return=e,a=a.sibling;else for(a=e.child;a!==null;)o|=a.lanes|a.childLanes,n|=a.subtreeFlags,n|=a.flags,a.return=e,a=a.sibling;return e.subtreeFlags|=n,e.childLanes=o,t}function K0(e,t,o){var n=t.pendingProps;switch(_l(t),t.tag){case 2:case 16:case 15:case 0:case 11:case 7:case 8:case 12:case 9:case 14:return ye(t),null;case 1:return qe(t.type)&&ws(),ye(t),null;case 3:return n=t.stateNode,en(),$(Ae),$(be),Ql(),n.pendingContext&&(n.context=n.pendingContext,n.pendingContext=null),(e===null||e.child===null)&&(Da(t)?t.flags|=4:e===null||e.memoizedState.isDehydrated&&!(t.flags&256)||(t.flags|=1024,Xe!==null&&(Xi(Xe),Xe=null))),Ui(e,t),ye(t),null;case 5:Kl(t);var a=mo(na.current);if(o=t.type,e!==null&&t.stateNode!=null)Tf(e,t,o,n,a),e.ref!==t.ref&&(t.flags|=512,t.flags|=2097152);else{if(!n){if(t.stateNode===null)throw Error(S(166));return ye(t),null}if(e=mo(lt.current),Da(t)){n=t.stateNode,o=t.type;var s=t.memoizedProps;switch(n[st]=t,n[ta]=s,e=(t.mode&1)!==0,o){case"dialog":U("cancel",n),U("close",n);break;case"iframe":case"object":case"embed":U("load",n);break;case"video":case"audio":for(a=0;a<En.length;a++)U(En[a],n);break;case"source":U("error",n);break;case"img":case"image":case"link":U("error",n),U("load",n);break;case"details":U("toggle",n);break;case"input":ac(n,s),U("invalid",n);break;case"select":n._wrapperState={wasMultiple:!!s.multiple},U("invalid",n);break;case"textarea":rc(n,s),U("invalid",n)}gi(o,s),a=null;for(var r in s)if(s.hasOwnProperty(r)){var i=s[r];r==="children"?typeof i=="string"?n.textContent!==i&&(s.suppressHydrationWarning!==!0&&Ra(n.textContent,i,e),a=["children",i]):typeof i=="number"&&n.textContent!==""+i&&(s.suppressHydrationWarning!==!0&&Ra(n.textContent,i,e),a=["children",""+i]):Wn.hasOwnProperty(r)&&i!=null&&r==="onScroll"&&U("scroll",n)}switch(o){case"input":ja(n),sc(n,s,!0);break;case"textarea":ja(n),ic(n);break;case"select":case"option":break;default:typeof s.onClick=="function"&&(n.onclick=xs)}n=a,t.updateQueue=n,n!==null&&(t.flags|=4)}else{r=a.nodeType===9?a:a.ownerDocument,e==="http://www.w3.org/1999/xhtml"&&(e=ap(o)),e==="http://www.w3.org/1999/xhtml"?o==="script"?(e=r.createElement("div"),e.innerHTML="<script><\/script>",e=e.removeChild(e.firstChild)):typeof n.is=="string"?e=r.createElement(o,{is:n.is}):(e=r.createElement(o),o==="select"&&(r=e,n.multiple?r.multiple=!0:n.size&&(r.size=n.size))):e=r.createElementNS(e,o),e[st]=t,e[ta]=n,qf(e,t,!1,!1),t.stateNode=e;e:{switch(r=vi(o,n),o){case"dialog":U("cancel",e),U("close",e),a=n;break;case"iframe":case"object":case"embed":U("load",e),a=n;break;case"video":case"audio":for(a=0;a<En.length;a++)U(En[a],e);a=n;break;case"source":U("error",e),a=n;break;case"img":case"image":case"link":U("error",e),U("load",e),a=n;break;case"details":U("toggle",e),a=n;break;case"input":ac(e,n),a=di(e,n),U("invalid",e);break;case"option":a=n;break;case"select":e._wrapperState={wasMultiple:!!n.multiple},a=Y({},n,{value:void 0}),U("invalid",e);break;case"textarea":rc(e,n),a=fi(e,n),U("invalid",e);break;default:a=n}gi(o,a),i=a;for(s in i)if(i.hasOwnProperty(s)){var l=i[s];s==="style"?ip(e,l):s==="dangerouslySetInnerHTML"?(l=l?l.__html:void 0,l!=null&&sp(e,l)):s==="children"?typeof l=="string"?(o!=="textarea"||l!=="")&&Gn(e,l):typeof l=="number"&&Gn(e,""+l):s!=="suppressContentEditableWarning"&&s!=="suppressHydrationWarning"&&s!=="autoFocus"&&(Wn.hasOwnProperty(s)?l!=null&&s==="onScroll"&&U("scroll",e):l!=null&&Pl(e,s,l,r))}switch(o){case"input":ja(e),sc(e,n,!1);break;case"textarea":ja(e),ic(e);break;case"option":n.value!=null&&e.setAttribute("value",""+Gt(n.value));break;case"select":e.multiple=!!n.multiple,s=n.value,s!=null?Uo(e,!!n.multiple,s,!1):n.defaultValue!=null&&Uo(e,!!n.multiple,n.defaultValue,!0);break;default:typeof a.onClick=="function"&&(e.onclick=xs)}switch(o){case"button":case"input":case"select":case"textarea":n=!!n.autoFocus;break e;case"img":n=!0;break e;default:n=!1}}n&&(t.flags|=4)}t.ref!==null&&(t.flags|=512,t.flags|=2097152)}return ye(t),null;case 6:if(e&&t.stateNode!=null)zf(e,t,e.memoizedProps,n);else{if(typeof n!="string"&&t.stateNode===null)throw Error(S(166));if(o=mo(na.current),mo(lt.current),Da(t)){if(n=t.stateNode,o=t.memoizedProps,n[st]=t,(s=n.nodeValue!==o)&&(e=Ne,e!==null))switch(e.tag){case 3:Ra(n.nodeValue,o,(e.mode&1)!==0);break;case 5:e.memoizedProps.suppressHydrationWarning!==!0&&Ra(n.nodeValue,o,(e.mode&1)!==0)}s&&(t.flags|=4)}else n=(o.nodeType===9?o:o.ownerDocument).createTextNode(n),n[st]=t,t.stateNode=n}return ye(t),null;case 13:if($(K),n=t.memoizedState,e===null||e.memoizedState!==null&&e.memoizedState.dehydrated!==null){if(G&&Me!==null&&t.mode&1&&!(t.flags&128))Kp(),Zo(),t.flags|=98560,s=!1;else if(s=Da(t),n!==null&&n.dehydrated!==null){if(e===null){if(!s)throw Error(S(318));if(s=t.memoizedState,s=s!==null?s.dehydrated:null,!s)throw Error(S(317));s[st]=t}else Zo(),!(t.flags&128)&&(t.memoizedState=null),t.flags|=4;ye(t),s=!1}else Xe!==null&&(Xi(Xe),Xe=null),s=!0;if(!s)return t.flags&65536?t:null}return t.flags&128?(t.lanes=o,t):(n=n!==null,n!==(e!==null&&e.memoizedState!==null)&&n&&(t.child.flags|=8192,t.mode&1&&(e===null||K.current&1?ue===0&&(ue=3):iu())),t.updateQueue!==null&&(t.flags|=4),ye(t),null);case 4:return en(),Ui(e,t),e===null&&Jn(t.stateNode.containerInfo),ye(t),null;case 10:return $l(t.type._context),ye(t),null;case 17:return qe(t.type)&&ws(),ye(t),null;case 19:if($(K),s=t.memoizedState,s===null)return ye(t),null;if(n=(t.flags&128)!==0,r=s.rendering,r===null)if(n)wn(s,!1);else{if(ue!==0||e!==null&&e.flags&128)for(e=t.child;e!==null;){if(r=Es(e),r!==null){for(t.flags|=128,wn(s,!1),n=r.updateQueue,n!==null&&(t.updateQueue=n,t.flags|=4),t.subtreeFlags=0,n=o,o=t.child;o!==null;)s=o,e=n,s.flags&=14680066,r=s.alternate,r===null?(s.childLanes=0,s.lanes=e,s.child=null,s.subtreeFlags=0,s.memoizedProps=null,s.memoizedState=null,s.updateQueue=null,s.dependencies=null,s.stateNode=null):(s.childLanes=r.childLanes,s.lanes=r.lanes,s.child=r.child,s.subtreeFlags=0,s.deletions=null,s.memoizedProps=r.memoizedProps,s.memoizedState=r.memoizedState,s.updateQueue=r.updateQueue,s.type=r.type,e=r.dependencies,s.dependencies=e===null?null:{lanes:e.lanes,firstContext:e.firstContext}),o=o.sibling;return F(K,K.current&1|2),t.child}e=e.sibling}s.tail!==null&&te()>on&&(t.flags|=128,n=!0,wn(s,!1),t.lanes=4194304)}else{if(!n)if(e=Es(r),e!==null){if(t.flags|=128,n=!0,o=e.updateQueue,o!==null&&(t.updateQueue=o,t.flags|=4),wn(s,!0),s.tail===null&&s.tailMode==="hidden"&&!r.alternate&&!G)return ye(t),null}else 2*te()-s.renderingStartTime>on&&o!==1073741824&&(t.flags|=128,n=!0,wn(s,!1),t.lanes=4194304);s.isBackwards?(r.sibling=t.child,t.child=r):(o=s.last,o!==null?o.sibling=r:t.child=r,s.last=r)}return s.tail!==null?(t=s.tail,s.rendering=t,s.tail=t.sibling,s.renderingStartTime=te(),t.sibling=null,o=K.current,F(K,n?o&1|2:o&1),t):(ye(t),null);case 22:case 23:return ru(),n=t.memoizedState!==null,e!==null&&e.memoizedState!==null!==n&&(t.flags|=8192),n&&t.mode&1?ze&1073741824&&(ye(t),t.subtreeFlags&6&&(t.flags|=8192)):ye(t),null;case 24:return null;case 25:return null}throw Error(S(156,t.tag))}function Q0(e,t){switch(_l(t),t.tag){case 1:return qe(t.type)&&ws(),e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 3:return en(),$(Ae),$(be),Ql(),e=t.flags,e&65536&&!(e&128)?(t.flags=e&-65537|128,t):null;case 5:return Kl(t),null;case 13:if($(K),e=t.memoizedState,e!==null&&e.dehydrated!==null){if(t.alternate===null)throw Error(S(340));Zo()}return e=t.flags,e&65536?(t.flags=e&-65537|128,t):null;case 19:return $(K),null;case 4:return en(),null;case 10:return $l(t.type._context),null;case 22:case 23:return ru(),null;case 24:return null;default:return null}}var Va=!1,we=!1,Y0=typeof WeakSet=="function"?WeakSet:Set,q=null;function Lo(e,t){var o=e.ref;if(o!==null)if(typeof o=="function")try{o(null)}catch(n){J(e,t,n)}else o.current=null}function $i(e,t,o){try{o()}catch(n){J(e,t,n)}}var Yc=!1;function X0(e,t){if(Ei=gs,e=Dp(),Vl(e)){if("selectionStart"in e)var o={start:e.selectionStart,end:e.selectionEnd};else e:{o=(o=e.ownerDocument)&&o.defaultView||window;var n=o.getSelection&&o.getSelection();if(n&&n.rangeCount!==0){o=n.anchorNode;var a=n.anchorOffset,s=n.focusNode;n=n.focusOffset;try{o.nodeType,s.nodeType}catch{o=null;break e}var r=0,i=-1,l=-1,u=0,d=0,p=e,m=null;t:for(;;){for(var v;p!==o||a!==0&&p.nodeType!==3||(i=r+a),p!==s||n!==0&&p.nodeType!==3||(l=r+n),p.nodeType===3&&(r+=p.nodeValue.length),(v=p.firstChild)!==null;)m=p,p=v;for(;;){if(p===e)break t;if(m===o&&++u===a&&(i=r),m===s&&++d===n&&(l=r),(v=p.nextSibling)!==null)break;p=m,m=p.parentNode}p=v}o=i===-1||l===-1?null:{start:i,end:l}}else o=null}o=o||{start:0,end:0}}else o=null;for(Ai={focusedElem:e,selectionRange:o},gs=!1,q=t;q!==null;)if(t=q,e=t.child,(t.subtreeFlags&1028)!==0&&e!==null)e.return=t,q=e;else for(;q!==null;){t=q;try{var x=t.alternate;if(t.flags&1024)switch(t.tag){case 0:case 11:case 15:break;case 1:if(x!==null){var y=x.memoizedProps,b=x.memoizedState,h=t.stateNode,f=h.getSnapshotBeforeUpdate(t.elementType===t.type?y:Qe(t.type,y),b);h.__reactInternalSnapshotBeforeUpdate=f}break;case 3:var g=t.stateNode.containerInfo;g.nodeType===1?g.textContent="":g.nodeType===9&&g.documentElement&&g.removeChild(g.documentElement);break;case 5:case 6:case 4:case 17:break;default:throw Error(S(163))}}catch(w){J(t,t.return,w)}if(e=t.sibling,e!==null){e.return=t.return,q=e;break}q=t.return}return x=Yc,Yc=!1,x}function On(e,t,o){var n=t.updateQueue;if(n=n!==null?n.lastEffect:null,n!==null){var a=n=n.next;do{if((a.tag&e)===e){var s=a.destroy;a.destroy=void 0,s!==void 0&&$i(t,o,s)}a=a.next}while(a!==n)}}function Zs(e,t){if(t=t.updateQueue,t=t!==null?t.lastEffect:null,t!==null){var o=t=t.next;do{if((o.tag&e)===e){var n=o.create;o.destroy=n()}o=o.next}while(o!==t)}}function Wi(e){var t=e.ref;if(t!==null){var o=e.stateNode;switch(e.tag){case 5:e=o;break;default:e=o}typeof t=="function"?t(e):t.current=e}}function Mf(e){var t=e.alternate;t!==null&&(e.alternate=null,Mf(t)),e.child=null,e.deletions=null,e.sibling=null,e.tag===5&&(t=e.stateNode,t!==null&&(delete t[st],delete t[ta],delete t[zi],delete t[N0],delete t[R0])),e.stateNode=null,e.return=null,e.dependencies=null,e.memoizedProps=null,e.memoizedState=null,e.pendingProps=null,e.stateNode=null,e.updateQueue=null}function Nf(e){return e.tag===5||e.tag===3||e.tag===4}function Xc(e){e:for(;;){for(;e.sibling===null;){if(e.return===null||Nf(e.return))return null;e=e.return}for(e.sibling.return=e.return,e=e.sibling;e.tag!==5&&e.tag!==6&&e.tag!==18;){if(e.flags&2||e.child===null||e.tag===4)continue e;e.child.return=e,e=e.child}if(!(e.flags&2))return e.stateNode}}function Gi(e,t,o){var n=e.tag;if(n===5||n===6)e=e.stateNode,t?o.nodeType===8?o.parentNode.insertBefore(e,t):o.insertBefore(e,t):(o.nodeType===8?(t=o.parentNode,t.insertBefore(e,o)):(t=o,t.appendChild(e)),o=o._reactRootContainer,o!=null||t.onclick!==null||(t.onclick=xs));else if(n!==4&&(e=e.child,e!==null))for(Gi(e,t,o),e=e.sibling;e!==null;)Gi(e,t,o),e=e.sibling}function Hi(e,t,o){var n=e.tag;if(n===5||n===6)e=e.stateNode,t?o.insertBefore(e,t):o.appendChild(e);else if(n!==4&&(e=e.child,e!==null))for(Hi(e,t,o),e=e.sibling;e!==null;)Hi(e,t,o),e=e.sibling}var fe=null,Ye=!1;function At(e,t,o){for(o=o.child;o!==null;)Rf(e,t,o),o=o.sibling}function Rf(e,t,o){if(it&&typeof it.onCommitFiberUnmount=="function")try{it.onCommitFiberUnmount($s,o)}catch{}switch(o.tag){case 5:we||Lo(o,t);case 6:var n=fe,a=Ye;fe=null,At(e,t,o),fe=n,Ye=a,fe!==null&&(Ye?(e=fe,o=o.stateNode,e.nodeType===8?e.parentNode.removeChild(o):e.removeChild(o)):fe.removeChild(o.stateNode));break;case 18:fe!==null&&(Ye?(e=fe,o=o.stateNode,e.nodeType===8?Mr(e.parentNode,o):e.nodeType===1&&Mr(e,o),Yn(e)):Mr(fe,o.stateNode));break;case 4:n=fe,a=Ye,fe=o.stateNode.containerInfo,Ye=!0,At(e,t,o),fe=n,Ye=a;break;case 0:case 11:case 14:case 15:if(!we&&(n=o.updateQueue,n!==null&&(n=n.lastEffect,n!==null))){a=n=n.next;do{var s=a,r=s.destroy;s=s.tag,r!==void 0&&(s&2||s&4)&&$i(o,t,r),a=a.next}while(a!==n)}At(e,t,o);break;case 1:if(!we&&(Lo(o,t),n=o.stateNode,typeof n.componentWillUnmount=="function"))try{n.props=o.memoizedProps,n.state=o.memoizedState,n.componentWillUnmount()}catch(i){J(o,t,i)}At(e,t,o);break;case 21:At(e,t,o);break;case 22:o.mode&1?(we=(n=we)||o.memoizedState!==null,At(e,t,o),we=n):At(e,t,o);break;default:At(e,t,o)}}function Zc(e){var t=e.updateQueue;if(t!==null){e.updateQueue=null;var o=e.stateNode;o===null&&(o=e.stateNode=new Y0),t.forEach(function(n){var a=ry.bind(null,e,n);o.has(n)||(o.add(n),n.then(a,a))})}}function Ke(e,t){var o=t.deletions;if(o!==null)for(var n=0;n<o.length;n++){var a=o[n];try{var s=e,r=t,i=r;e:for(;i!==null;){switch(i.tag){case 5:fe=i.stateNode,Ye=!1;break e;case 3:fe=i.stateNode.containerInfo,Ye=!0;break e;case 4:fe=i.stateNode.containerInfo,Ye=!0;break e}i=i.return}if(fe===null)throw Error(S(160));Rf(s,r,a),fe=null,Ye=!1;var l=a.alternate;l!==null&&(l.return=null),a.return=null}catch(u){J(a,t,u)}}if(t.subtreeFlags&12854)for(t=t.child;t!==null;)Df(t,e),t=t.sibling}function Df(e,t){var o=e.alternate,n=e.flags;switch(e.tag){case 0:case 11:case 14:case 15:if(Ke(t,e),nt(e),n&4){try{On(3,e,e.return),Zs(3,e)}catch(y){J(e,e.return,y)}try{On(5,e,e.return)}catch(y){J(e,e.return,y)}}break;case 1:Ke(t,e),nt(e),n&512&&o!==null&&Lo(o,o.return);break;case 5:if(Ke(t,e),nt(e),n&512&&o!==null&&Lo(o,o.return),e.flags&32){var a=e.stateNode;try{Gn(a,"")}catch(y){J(e,e.return,y)}}if(n&4&&(a=e.stateNode,a!=null)){var s=e.memoizedProps,r=o!==null?o.memoizedProps:s,i=e.type,l=e.updateQueue;if(e.updateQueue=null,l!==null)try{i==="input"&&s.type==="radio"&&s.name!=null&&op(a,s),vi(i,r);var u=vi(i,s);for(r=0;r<l.length;r+=2){var d=l[r],p=l[r+1];d==="style"?ip(a,p):d==="dangerouslySetInnerHTML"?sp(a,p):d==="children"?Gn(a,p):Pl(a,d,p,u)}switch(i){case"input":mi(a,s);break;case"textarea":np(a,s);break;case"select":var m=a._wrapperState.wasMultiple;a._wrapperState.wasMultiple=!!s.multiple;var v=s.value;v!=null?Uo(a,!!s.multiple,v,!1):m!==!!s.multiple&&(s.defaultValue!=null?Uo(a,!!s.multiple,s.defaultValue,!0):Uo(a,!!s.multiple,s.multiple?[]:"",!1))}a[ta]=s}catch(y){J(e,e.return,y)}}break;case 6:if(Ke(t,e),nt(e),n&4){if(e.stateNode===null)throw Error(S(162));a=e.stateNode,s=e.memoizedProps;try{a.nodeValue=s}catch(y){J(e,e.return,y)}}break;case 3:if(Ke(t,e),nt(e),n&4&&o!==null&&o.memoizedState.isDehydrated)try{Yn(t.containerInfo)}catch(y){J(e,e.return,y)}break;case 4:Ke(t,e),nt(e);break;case 13:Ke(t,e),nt(e),a=e.child,a.flags&8192&&(s=a.memoizedState!==null,a.stateNode.isHidden=s,!s||a.alternate!==null&&a.alternate.memoizedState!==null||(au=te())),n&4&&Zc(e);break;case 22:if(d=o!==null&&o.memoizedState!==null,e.mode&1?(we=(u=we)||d,Ke(t,e),we=u):Ke(t,e),nt(e),n&8192){if(u=e.memoizedState!==null,(e.stateNode.isHidden=u)&&!d&&e.mode&1)for(q=e,d=e.child;d!==null;){for(p=q=d;q!==null;){switch(m=q,v=m.child,m.tag){case 0:case 11:case 14:case 15:On(4,m,m.return);break;case 1:Lo(m,m.return);var x=m.stateNode;if(typeof x.componentWillUnmount=="function"){n=m,o=m.return;try{t=n,x.props=t.memoizedProps,x.state=t.memoizedState,x.componentWillUnmount()}catch(y){J(n,o,y)}}break;case 5:Lo(m,m.return);break;case 22:if(m.memoizedState!==null){ed(p);continue}}v!==null?(v.return=m,q=v):ed(p)}d=d.sibling}e:for(d=null,p=e;;){if(p.tag===5){if(d===null){d=p;try{a=p.stateNode,u?(s=a.style,typeof s.setProperty=="function"?s.setProperty("display","none","important"):s.display="none"):(i=p.stateNode,l=p.memoizedProps.style,r=l!=null&&l.hasOwnProperty("display")?l.display:null,i.style.display=rp("display",r))}catch(y){J(e,e.return,y)}}}else if(p.tag===6){if(d===null)try{p.stateNode.nodeValue=u?"":p.memoizedProps}catch(y){J(e,e.return,y)}}else if((p.tag!==22&&p.tag!==23||p.memoizedState===null||p===e)&&p.child!==null){p.child.return=p,p=p.child;continue}if(p===e)break e;for(;p.sibling===null;){if(p.return===null||p.return===e)break e;d===p&&(d=null),p=p.return}d===p&&(d=null),p.sibling.return=p.return,p=p.sibling}}break;case 19:Ke(t,e),nt(e),n&4&&Zc(e);break;case 21:break;default:Ke(t,e),nt(e)}}function nt(e){var t=e.flags;if(t&2){try{e:{for(var o=e.return;o!==null;){if(Nf(o)){var n=o;break e}o=o.return}throw Error(S(160))}switch(n.tag){case 5:var a=n.stateNode;n.flags&32&&(Gn(a,""),n.flags&=-33);var s=Xc(e);Hi(e,s,a);break;case 3:case 4:var r=n.stateNode.containerInfo,i=Xc(e);Gi(e,i,r);break;default:throw Error(S(161))}}catch(l){J(e,e.return,l)}e.flags&=-3}t&4096&&(e.flags&=-4097)}function Z0(e,t,o){q=e,Lf(e)}function Lf(e,t,o){for(var n=(e.mode&1)!==0;q!==null;){var a=q,s=a.child;if(a.tag===22&&n){var r=a.memoizedState!==null||Va;if(!r){var i=a.alternate,l=i!==null&&i.memoizedState!==null||we;i=Va;var u=we;if(Va=r,(we=l)&&!u)for(q=a;q!==null;)r=q,l=r.child,r.tag===22&&r.memoizedState!==null?td(a):l!==null?(l.return=r,q=l):td(a);for(;s!==null;)q=s,Lf(s),s=s.sibling;q=a,Va=i,we=u}Jc(e)}else a.subtreeFlags&8772&&s!==null?(s.return=a,q=s):Jc(e)}}function Jc(e){for(;q!==null;){var t=q;if(t.flags&8772){var o=t.alternate;try{if(t.flags&8772)switch(t.tag){case 0:case 11:case 15:we||Zs(5,t);break;case 1:var n=t.stateNode;if(t.flags&4&&!we)if(o===null)n.componentDidMount();else{var a=t.elementType===t.type?o.memoizedProps:Qe(t.type,o.memoizedProps);n.componentDidUpdate(a,o.memoizedState,n.__reactInternalSnapshotBeforeUpdate)}var s=t.updateQueue;s!==null&&Oc(t,s,n);break;case 3:var r=t.updateQueue;if(r!==null){if(o=null,t.child!==null)switch(t.child.tag){case 5:o=t.child.stateNode;break;case 1:o=t.child.stateNode}Oc(t,r,o)}break;case 5:var i=t.stateNode;if(o===null&&t.flags&4){o=i;var l=t.memoizedProps;switch(t.type){case"button":case"input":case"select":case"textarea":l.autoFocus&&o.focus();break;case"img":l.src&&(o.src=l.src)}}break;case 6:break;case 4:break;case 12:break;case 13:if(t.memoizedState===null){var u=t.alternate;if(u!==null){var d=u.memoizedState;if(d!==null){var p=d.dehydrated;p!==null&&Yn(p)}}}break;case 19:case 17:case 21:case 22:case 23:case 25:break;default:throw Error(S(163))}we||t.flags&512&&Wi(t)}catch(m){J(t,t.return,m)}}if(t===e){q=null;break}if(o=t.sibling,o!==null){o.return=t.return,q=o;break}q=t.return}}function ed(e){for(;q!==null;){var t=q;if(t===e){q=null;break}var o=t.sibling;if(o!==null){o.return=t.return,q=o;break}q=t.return}}function td(e){for(;q!==null;){var t=q;try{switch(t.tag){case 0:case 11:case 15:var o=t.return;try{Zs(4,t)}catch(l){J(t,o,l)}break;case 1:var n=t.stateNode;if(typeof n.componentDidMount=="function"){var a=t.return;try{n.componentDidMount()}catch(l){J(t,a,l)}}var s=t.return;try{Wi(t)}catch(l){J(t,s,l)}break;case 5:var r=t.return;try{Wi(t)}catch(l){J(t,r,l)}}}catch(l){J(t,t.return,l)}if(t===e){q=null;break}var i=t.sibling;if(i!==null){i.return=t.return,q=i;break}q=t.return}}var J0=Math.ceil,Ts=jt.ReactCurrentDispatcher,ou=jt.ReactCurrentOwner,We=jt.ReactCurrentBatchConfig,V=0,me=null,ne=null,he=0,ze=0,Oo=Zt(0),ue=0,ia=null,wo=0,Js=0,nu=0,Vn=null,je=null,au=0,on=1/0,ft=null,zs=!1,Ki=null,Ut=null,Ia=!1,Ot=null,Ms=0,In=0,Qi=null,ts=-1,os=0;function Ce(){return V&6?te():ts!==-1?ts:ts=te()}function $t(e){return e.mode&1?V&2&&he!==0?he&-he:L0.transition!==null?(os===0&&(os=xp()),os):(e=_,e!==0||(e=window.event,e=e===void 0?16:jp(e.type)),e):1}function Je(e,t,o,n){if(50<In)throw In=0,Qi=null,Error(S(185));pa(e,o,n),(!(V&2)||e!==me)&&(e===me&&(!(V&2)&&(Js|=o),ue===4&&Dt(e,he)),Te(e,n),o===1&&V===0&&!(t.mode&1)&&(on=te()+500,Qs&&Jt()))}function Te(e,t){var o=e.callbackNode;Lv(e,t);var n=hs(e,e===me?he:0);if(n===0)o!==null&&cc(o),e.callbackNode=null,e.callbackPriority=0;else if(t=n&-n,e.callbackPriority!==t){if(o!=null&&cc(o),t===1)e.tag===0?D0(od.bind(null,e)):Wp(od.bind(null,e)),z0(function(){!(V&6)&&Jt()}),o=null;else{switch(wp(n)){case 1:o=Tl;break;case 4:o=vp;break;case 16:o=fs;break;case 536870912:o=yp;break;default:o=fs}o=$f(o,Of.bind(null,e))}e.callbackPriority=t,e.callbackNode=o}}function Of(e,t){if(ts=-1,os=0,V&6)throw Error(S(327));var o=e.callbackNode;if(Ko()&&e.callbackNode!==o)return null;var n=hs(e,e===me?he:0);if(n===0)return null;if(n&30||n&e.expiredLanes||t)t=Ns(e,n);else{t=n;var a=V;V|=2;var s=If();(me!==e||he!==t)&&(ft=null,on=te()+500,fo(e,t));do try{oy();break}catch(i){Vf(e,i)}while(!0);Ul(),Ts.current=s,V=a,ne!==null?t=0:(me=null,he=0,t=ue)}if(t!==0){if(t===2&&(a=ki(e),a!==0&&(n=a,t=Yi(e,a))),t===1)throw o=ia,fo(e,0),Dt(e,n),Te(e,te()),o;if(t===6)Dt(e,n);else{if(a=e.current.alternate,!(n&30)&&!ey(a)&&(t=Ns(e,n),t===2&&(s=ki(e),s!==0&&(n=s,t=Yi(e,s))),t===1))throw o=ia,fo(e,0),Dt(e,n),Te(e,te()),o;switch(e.finishedWork=a,e.finishedLanes=n,t){case 0:case 1:throw Error(S(345));case 2:ro(e,je,ft);break;case 3:if(Dt(e,n),(n&130023424)===n&&(t=au+500-te(),10<t)){if(hs(e,0)!==0)break;if(a=e.suspendedLanes,(a&n)!==n){Ce(),e.pingedLanes|=e.suspendedLanes&a;break}e.timeoutHandle=Ti(ro.bind(null,e,je,ft),t);break}ro(e,je,ft);break;case 4:if(Dt(e,n),(n&4194240)===n)break;for(t=e.eventTimes,a=-1;0<n;){var r=31-Ze(n);s=1<<r,r=t[r],r>a&&(a=r),n&=~s}if(n=a,n=te()-n,n=(120>n?120:480>n?480:1080>n?1080:1920>n?1920:3e3>n?3e3:4320>n?4320:1960*J0(n/1960))-n,10<n){e.timeoutHandle=Ti(ro.bind(null,e,je,ft),n);break}ro(e,je,ft);break;case 5:ro(e,je,ft);break;default:throw Error(S(329))}}}return Te(e,te()),e.callbackNode===o?Of.bind(null,e):null}function Yi(e,t){var o=Vn;return e.current.memoizedState.isDehydrated&&(fo(e,t).flags|=256),e=Ns(e,t),e!==2&&(t=je,je=o,t!==null&&Xi(t)),e}function Xi(e){je===null?je=e:je.push.apply(je,e)}function ey(e){for(var t=e;;){if(t.flags&16384){var o=t.updateQueue;if(o!==null&&(o=o.stores,o!==null))for(var n=0;n<o.length;n++){var a=o[n],s=a.getSnapshot;a=a.value;try{if(!et(s(),a))return!1}catch{return!1}}}if(o=t.child,t.subtreeFlags&16384&&o!==null)o.return=t,t=o;else{if(t===e)break;for(;t.sibling===null;){if(t.return===null||t.return===e)return!0;t=t.return}t.sibling.return=t.return,t=t.sibling}}return!0}function Dt(e,t){for(t&=~nu,t&=~Js,e.suspendedLanes|=t,e.pingedLanes&=~t,e=e.expirationTimes;0<t;){var o=31-Ze(t),n=1<<o;e[o]=-1,t&=~n}}function od(e){if(V&6)throw Error(S(327));Ko();var t=hs(e,0);if(!(t&1))return Te(e,te()),null;var o=Ns(e,t);if(e.tag!==0&&o===2){var n=ki(e);n!==0&&(t=n,o=Yi(e,n))}if(o===1)throw o=ia,fo(e,0),Dt(e,t),Te(e,te()),o;if(o===6)throw Error(S(345));return e.finishedWork=e.current.alternate,e.finishedLanes=t,ro(e,je,ft),Te(e,te()),null}function su(e,t){var o=V;V|=1;try{return e(t)}finally{V=o,V===0&&(on=te()+500,Qs&&Jt())}}function bo(e){Ot!==null&&Ot.tag===0&&!(V&6)&&Ko();var t=V;V|=1;var o=We.transition,n=_;try{if(We.transition=null,_=1,e)return e()}finally{_=n,We.transition=o,V=t,!(V&6)&&Jt()}}function ru(){ze=Oo.current,$(Oo)}function fo(e,t){e.finishedWork=null,e.finishedLanes=0;var o=e.timeoutHandle;if(o!==-1&&(e.timeoutHandle=-1,T0(o)),ne!==null)for(o=ne.return;o!==null;){var n=o;switch(_l(n),n.tag){case 1:n=n.type.childContextTypes,n!=null&&ws();break;case 3:en(),$(Ae),$(be),Ql();break;case 5:Kl(n);break;case 4:en();break;case 13:$(K);break;case 19:$(K);break;case 10:$l(n.type._context);break;case 22:case 23:ru()}o=o.return}if(me=e,ne=e=Wt(e.current,null),he=ze=t,ue=0,ia=null,nu=Js=wo=0,je=Vn=null,co!==null){for(t=0;t<co.length;t++)if(o=co[t],n=o.interleaved,n!==null){o.interleaved=null;var a=n.next,s=o.pending;if(s!==null){var r=s.next;s.next=a,n.next=r}o.pending=n}co=null}return e}function Vf(e,t){do{var o=ne;try{if(Ul(),Za.current=qs,As){for(var n=Q.memoizedState;n!==null;){var a=n.queue;a!==null&&(a.pending=null),n=n.next}As=!1}if(xo=0,de=re=Q=null,Ln=!1,aa=0,ou.current=null,o===null||o.return===null){ue=1,ia=t,ne=null;break}e:{var s=e,r=o.return,i=o,l=t;if(t=he,i.flags|=32768,l!==null&&typeof l=="object"&&typeof l.then=="function"){var u=l,d=i,p=d.tag;if(!(d.mode&1)&&(p===0||p===11||p===15)){var m=d.alternate;m?(d.updateQueue=m.updateQueue,d.memoizedState=m.memoizedState,d.lanes=m.lanes):(d.updateQueue=null,d.memoizedState=null)}var v=Uc(r);if(v!==null){v.flags&=-257,$c(v,r,i,s,t),v.mode&1&&Bc(s,u,t),t=v,l=u;var x=t.updateQueue;if(x===null){var y=new Set;y.add(l),t.updateQueue=y}else x.add(l);break e}else{if(!(t&1)){Bc(s,u,t),iu();break e}l=Error(S(426))}}else if(G&&i.mode&1){var b=Uc(r);if(b!==null){!(b.flags&65536)&&(b.flags|=256),$c(b,r,i,s,t),Fl(tn(l,i));break e}}s=l=tn(l,i),ue!==4&&(ue=2),Vn===null?Vn=[s]:Vn.push(s),s=r;do{switch(s.tag){case 3:s.flags|=65536,t&=-t,s.lanes|=t;var h=bf(s,l,t);Lc(s,h);break e;case 1:i=l;var f=s.type,g=s.stateNode;if(!(s.flags&128)&&(typeof f.getDerivedStateFromError=="function"||g!==null&&typeof g.componentDidCatch=="function"&&(Ut===null||!Ut.has(g)))){s.flags|=65536,t&=-t,s.lanes|=t;var w=kf(s,i,t);Lc(s,w);break e}}s=s.return}while(s!==null)}Ff(o)}catch(k){t=k,ne===o&&o!==null&&(ne=o=o.return);continue}break}while(!0)}function If(){var e=Ts.current;return Ts.current=qs,e===null?qs:e}function iu(){(ue===0||ue===3||ue===2)&&(ue=4),me===null||!(wo&268435455)&&!(Js&268435455)||Dt(me,he)}function Ns(e,t){var o=V;V|=2;var n=If();(me!==e||he!==t)&&(ft=null,fo(e,t));do try{ty();break}catch(a){Vf(e,a)}while(!0);if(Ul(),V=o,Ts.current=n,ne!==null)throw Error(S(261));return me=null,he=0,ue}function ty(){for(;ne!==null;)_f(ne)}function oy(){for(;ne!==null&&!Ev();)_f(ne)}function _f(e){var t=Uf(e.alternate,e,ze);e.memoizedProps=e.pendingProps,t===null?Ff(e):ne=t,ou.current=null}function Ff(e){var t=e;do{var o=t.alternate;if(e=t.return,t.flags&32768){if(o=Q0(o,t),o!==null){o.flags&=32767,ne=o;return}if(e!==null)e.flags|=32768,e.subtreeFlags=0,e.deletions=null;else{ue=6,ne=null;return}}else if(o=K0(o,t,ze),o!==null){ne=o;return}if(t=t.sibling,t!==null){ne=t;return}ne=t=e}while(t!==null);ue===0&&(ue=5)}function ro(e,t,o){var n=_,a=We.transition;try{We.transition=null,_=1,ny(e,t,o,n)}finally{We.transition=a,_=n}return null}function ny(e,t,o,n){do Ko();while(Ot!==null);if(V&6)throw Error(S(327));o=e.finishedWork;var a=e.finishedLanes;if(o===null)return null;if(e.finishedWork=null,e.finishedLanes=0,o===e.current)throw Error(S(177));e.callbackNode=null,e.callbackPriority=0;var s=o.lanes|o.childLanes;if(Ov(e,s),e===me&&(ne=me=null,he=0),!(o.subtreeFlags&2064)&&!(o.flags&2064)||Ia||(Ia=!0,$f(fs,function(){return Ko(),null})),s=(o.flags&15990)!==0,o.subtreeFlags&15990||s){s=We.transition,We.transition=null;var r=_;_=1;var i=V;V|=4,ou.current=null,X0(e,o),Df(o,e),C0(Ai),gs=!!Ei,Ai=Ei=null,e.current=o,Z0(o),Av(),V=i,_=r,We.transition=s}else e.current=o;if(Ia&&(Ia=!1,Ot=e,Ms=a),s=e.pendingLanes,s===0&&(Ut=null),zv(o.stateNode),Te(e,te()),t!==null)for(n=e.onRecoverableError,o=0;o<t.length;o++)a=t[o],n(a.value,{componentStack:a.stack,digest:a.digest});if(zs)throw zs=!1,e=Ki,Ki=null,e;return Ms&1&&e.tag!==0&&Ko(),s=e.pendingLanes,s&1?e===Qi?In++:(In=0,Qi=e):In=0,Jt(),null}function Ko(){if(Ot!==null){var e=wp(Ms),t=We.transition,o=_;try{if(We.transition=null,_=16>e?16:e,Ot===null)var n=!1;else{if(e=Ot,Ot=null,Ms=0,V&6)throw Error(S(331));var a=V;for(V|=4,q=e.current;q!==null;){var s=q,r=s.child;if(q.flags&16){var i=s.deletions;if(i!==null){for(var l=0;l<i.length;l++){var u=i[l];for(q=u;q!==null;){var d=q;switch(d.tag){case 0:case 11:case 15:On(8,d,s)}var p=d.child;if(p!==null)p.return=d,q=p;else for(;q!==null;){d=q;var m=d.sibling,v=d.return;if(Mf(d),d===u){q=null;break}if(m!==null){m.return=v,q=m;break}q=v}}}var x=s.alternate;if(x!==null){var y=x.child;if(y!==null){x.child=null;do{var b=y.sibling;y.sibling=null,y=b}while(y!==null)}}q=s}}if(s.subtreeFlags&2064&&r!==null)r.return=s,q=r;else e:for(;q!==null;){if(s=q,s.flags&2048)switch(s.tag){case 0:case 11:case 15:On(9,s,s.return)}var h=s.sibling;if(h!==null){h.return=s.return,q=h;break e}q=s.return}}var f=e.current;for(q=f;q!==null;){r=q;var g=r.child;if(r.subtreeFlags&2064&&g!==null)g.return=r,q=g;else e:for(r=f;q!==null;){if(i=q,i.flags&2048)try{switch(i.tag){case 0:case 11:case 15:Zs(9,i)}}catch(k){J(i,i.return,k)}if(i===r){q=null;break e}var w=i.sibling;if(w!==null){w.return=i.return,q=w;break e}q=i.return}}if(V=a,Jt(),it&&typeof it.onPostCommitFiberRoot=="function")try{it.onPostCommitFiberRoot($s,e)}catch{}n=!0}return n}finally{_=o,We.transition=t}}return!1}function nd(e,t,o){t=tn(o,t),t=bf(e,t,1),e=Bt(e,t,1),t=Ce(),e!==null&&(pa(e,1,t),Te(e,t))}function J(e,t,o){if(e.tag===3)nd(e,e,o);else for(;t!==null;){if(t.tag===3){nd(t,e,o);break}else if(t.tag===1){var n=t.stateNode;if(typeof t.type.getDerivedStateFromError=="function"||typeof n.componentDidCatch=="function"&&(Ut===null||!Ut.has(n))){e=tn(o,e),e=kf(t,e,1),t=Bt(t,e,1),e=Ce(),t!==null&&(pa(t,1,e),Te(t,e));break}}t=t.return}}function ay(e,t,o){var n=e.pingCache;n!==null&&n.delete(t),t=Ce(),e.pingedLanes|=e.suspendedLanes&o,me===e&&(he&o)===o&&(ue===4||ue===3&&(he&130023424)===he&&500>te()-au?fo(e,0):nu|=o),Te(e,t)}function Bf(e,t){t===0&&(e.mode&1?(t=qa,qa<<=1,!(qa&130023424)&&(qa=4194304)):t=1);var o=Ce();e=St(e,t),e!==null&&(pa(e,t,o),Te(e,o))}function sy(e){var t=e.memoizedState,o=0;t!==null&&(o=t.retryLane),Bf(e,o)}function ry(e,t){var o=0;switch(e.tag){case 13:var n=e.stateNode,a=e.memoizedState;a!==null&&(o=a.retryLane);break;case 19:n=e.stateNode;break;default:throw Error(S(314))}n!==null&&n.delete(t),Bf(e,o)}var Uf;Uf=function(e,t,o){if(e!==null)if(e.memoizedProps!==t.pendingProps||Ae.current)Ee=!0;else{if(!(e.lanes&o)&&!(t.flags&128))return Ee=!1,H0(e,t,o);Ee=!!(e.flags&131072)}else Ee=!1,G&&t.flags&1048576&&Gp(t,Cs,t.index);switch(t.lanes=0,t.tag){case 2:var n=t.type;es(e,t),e=t.pendingProps;var a=Xo(t,be.current);Ho(t,o),a=Xl(null,t,n,e,a,o);var s=Zl();return t.flags|=1,typeof a=="object"&&a!==null&&typeof a.render=="function"&&a.$$typeof===void 0?(t.tag=1,t.memoizedState=null,t.updateQueue=null,qe(n)?(s=!0,bs(t)):s=!1,t.memoizedState=a.state!==null&&a.state!==void 0?a.state:null,Gl(t),a.updater=Xs,t.stateNode=a,a._reactInternals=t,Oi(t,n,e,o),t=_i(null,t,n,!0,s,o)):(t.tag=0,G&&s&&Il(t),ke(null,t,a,o),t=t.child),t;case 16:n=t.elementType;e:{switch(es(e,t),e=t.pendingProps,a=n._init,n=a(n._payload),t.type=n,a=t.tag=ly(n),e=Qe(n,e),a){case 0:t=Ii(null,t,n,e,o);break e;case 1:t=Hc(null,t,n,e,o);break e;case 11:t=Wc(null,t,n,e,o);break e;case 14:t=Gc(null,t,n,Qe(n.type,e),o);break e}throw Error(S(306,n,""))}return t;case 0:return n=t.type,a=t.pendingProps,a=t.elementType===n?a:Qe(n,a),Ii(e,t,n,a,o);case 1:return n=t.type,a=t.pendingProps,a=t.elementType===n?a:Qe(n,a),Hc(e,t,n,a,o);case 3:e:{if(jf(t),e===null)throw Error(S(387));n=t.pendingProps,s=t.memoizedState,a=s.element,Zp(e,t),js(t,n,null,o);var r=t.memoizedState;if(n=r.element,s.isDehydrated)if(s={element:n,isDehydrated:!1,cache:r.cache,pendingSuspenseBoundaries:r.pendingSuspenseBoundaries,transitions:r.transitions},t.updateQueue.baseState=s,t.memoizedState=s,t.flags&256){a=tn(Error(S(423)),t),t=Kc(e,t,n,o,a);break e}else if(n!==a){a=tn(Error(S(424)),t),t=Kc(e,t,n,o,a);break e}else for(Me=Ft(t.stateNode.containerInfo.firstChild),Ne=t,G=!0,Xe=null,o=Yp(t,null,n,o),t.child=o;o;)o.flags=o.flags&-3|4096,o=o.sibling;else{if(Zo(),n===a){t=Pt(e,t,o);break e}ke(e,t,n,o)}t=t.child}return t;case 5:return Jp(t),e===null&&Ri(t),n=t.type,a=t.pendingProps,s=e!==null?e.memoizedProps:null,r=a.children,qi(n,a)?r=null:s!==null&&qi(n,s)&&(t.flags|=32),Pf(e,t),ke(e,t,r,o),t.child;case 6:return e===null&&Ri(t),null;case 13:return Ef(e,t,o);case 4:return Hl(t,t.stateNode.containerInfo),n=t.pendingProps,e===null?t.child=Jo(t,null,n,o):ke(e,t,n,o),t.child;case 11:return n=t.type,a=t.pendingProps,a=t.elementType===n?a:Qe(n,a),Wc(e,t,n,a,o);case 7:return ke(e,t,t.pendingProps,o),t.child;case 8:return ke(e,t,t.pendingProps.children,o),t.child;case 12:return ke(e,t,t.pendingProps.children,o),t.child;case 10:e:{if(n=t.type._context,a=t.pendingProps,s=t.memoizedProps,r=a.value,F(Ss,n._currentValue),n._currentValue=r,s!==null)if(et(s.value,r)){if(s.children===a.children&&!Ae.current){t=Pt(e,t,o);break e}}else for(s=t.child,s!==null&&(s.return=t);s!==null;){var i=s.dependencies;if(i!==null){r=s.child;for(var l=i.firstContext;l!==null;){if(l.context===n){if(s.tag===1){l=xt(-1,o&-o),l.tag=2;var u=s.updateQueue;if(u!==null){u=u.shared;var d=u.pending;d===null?l.next=l:(l.next=d.next,d.next=l),u.pending=l}}s.lanes|=o,l=s.alternate,l!==null&&(l.lanes|=o),Di(s.return,o,t),i.lanes|=o;break}l=l.next}}else if(s.tag===10)r=s.type===t.type?null:s.child;else if(s.tag===18){if(r=s.return,r===null)throw Error(S(341));r.lanes|=o,i=r.alternate,i!==null&&(i.lanes|=o),Di(r,o,t),r=s.sibling}else r=s.child;if(r!==null)r.return=s;else for(r=s;r!==null;){if(r===t){r=null;break}if(s=r.sibling,s!==null){s.return=r.return,r=s;break}r=r.return}s=r}ke(e,t,a.children,o),t=t.child}return t;case 9:return a=t.type,n=t.pendingProps.children,Ho(t,o),a=Ge(a),n=n(a),t.flags|=1,ke(e,t,n,o),t.child;case 14:return n=t.type,a=Qe(n,t.pendingProps),a=Qe(n.type,a),Gc(e,t,n,a,o);case 15:return Cf(e,t,t.type,t.pendingProps,o);case 17:return n=t.type,a=t.pendingProps,a=t.elementType===n?a:Qe(n,a),es(e,t),t.tag=1,qe(n)?(e=!0,bs(t)):e=!1,Ho(t,o),wf(t,n,a),Oi(t,n,a,o),_i(null,t,n,!0,e,o);case 19:return Af(e,t,o);case 22:return Sf(e,t,o)}throw Error(S(156,t.tag))};function $f(e,t){return gp(e,t)}function iy(e,t,o,n){this.tag=e,this.key=o,this.sibling=this.child=this.return=this.stateNode=this.type=this.elementType=null,this.index=0,this.ref=null,this.pendingProps=t,this.dependencies=this.memoizedState=this.updateQueue=this.memoizedProps=null,this.mode=n,this.subtreeFlags=this.flags=0,this.deletions=null,this.childLanes=this.lanes=0,this.alternate=null}function $e(e,t,o,n){return new iy(e,t,o,n)}function lu(e){return e=e.prototype,!(!e||!e.isReactComponent)}function ly(e){if(typeof e=="function")return lu(e)?1:0;if(e!=null){if(e=e.$$typeof,e===El)return 11;if(e===Al)return 14}return 2}function Wt(e,t){var o=e.alternate;return o===null?(o=$e(e.tag,t,e.key,e.mode),o.elementType=e.elementType,o.type=e.type,o.stateNode=e.stateNode,o.alternate=e,e.alternate=o):(o.pendingProps=t,o.type=e.type,o.flags=0,o.subtreeFlags=0,o.deletions=null),o.flags=e.flags&14680064,o.childLanes=e.childLanes,o.lanes=e.lanes,o.child=e.child,o.memoizedProps=e.memoizedProps,o.memoizedState=e.memoizedState,o.updateQueue=e.updateQueue,t=e.dependencies,o.dependencies=t===null?null:{lanes:t.lanes,firstContext:t.firstContext},o.sibling=e.sibling,o.index=e.index,o.ref=e.ref,o}function ns(e,t,o,n,a,s){var r=2;if(n=e,typeof e=="function")lu(e)&&(r=1);else if(typeof e=="string")r=5;else e:switch(e){case Eo:return ho(o.children,a,s,t);case jl:r=8,a|=8;break;case ii:return e=$e(12,o,t,a|2),e.elementType=ii,e.lanes=s,e;case li:return e=$e(13,o,t,a),e.elementType=li,e.lanes=s,e;case ui:return e=$e(19,o,t,a),e.elementType=ui,e.lanes=s,e;case Jm:return er(o,a,s,t);default:if(typeof e=="object"&&e!==null)switch(e.$$typeof){case Xm:r=10;break e;case Zm:r=9;break e;case El:r=11;break e;case Al:r=14;break e;case Mt:r=16,n=null;break e}throw Error(S(130,e==null?e:typeof e,""))}return t=$e(r,o,t,a),t.elementType=e,t.type=n,t.lanes=s,t}function ho(e,t,o,n){return e=$e(7,e,n,t),e.lanes=o,e}function er(e,t,o,n){return e=$e(22,e,n,t),e.elementType=Jm,e.lanes=o,e.stateNode={isHidden:!1},e}function _r(e,t,o){return e=$e(6,e,null,t),e.lanes=o,e}function Fr(e,t,o){return t=$e(4,e.children!==null?e.children:[],e.key,t),t.lanes=o,t.stateNode={containerInfo:e.containerInfo,pendingChildren:null,implementation:e.implementation},t}function uy(e,t,o,n,a){this.tag=t,this.containerInfo=e,this.finishedWork=this.pingCache=this.current=this.pendingChildren=null,this.timeoutHandle=-1,this.callbackNode=this.pendingContext=this.context=null,this.callbackPriority=0,this.eventTimes=br(0),this.expirationTimes=br(-1),this.entangledLanes=this.finishedLanes=this.mutableReadLanes=this.expiredLanes=this.pingedLanes=this.suspendedLanes=this.pendingLanes=0,this.entanglements=br(0),this.identifierPrefix=n,this.onRecoverableError=a,this.mutableSourceEagerHydrationData=null}function uu(e,t,o,n,a,s,r,i,l){return e=new uy(e,t,o,i,l),t===1?(t=1,s===!0&&(t|=8)):t=0,s=$e(3,null,null,t),e.current=s,s.stateNode=e,s.memoizedState={element:n,isDehydrated:o,cache:null,transitions:null,pendingSuspenseBoundaries:null},Gl(s),e}function cy(e,t,o){var n=3<arguments.length&&arguments[3]!==void 0?arguments[3]:null;return{$$typeof:jo,key:n==null?null:""+n,children:e,containerInfo:t,implementation:o}}function Wf(e){if(!e)return Ht;e=e._reactInternals;e:{if(Co(e)!==e||e.tag!==1)throw Error(S(170));var t=e;do{switch(t.tag){case 3:t=t.stateNode.context;break e;case 1:if(qe(t.type)){t=t.stateNode.__reactInternalMemoizedMergedChildContext;break e}}t=t.return}while(t!==null);throw Error(S(171))}if(e.tag===1){var o=e.type;if(qe(o))return $p(e,o,t)}return t}function Gf(e,t,o,n,a,s,r,i,l){return e=uu(o,n,!0,e,a,s,r,i,l),e.context=Wf(null),o=e.current,n=Ce(),a=$t(o),s=xt(n,a),s.callback=t??null,Bt(o,s,a),e.current.lanes=a,pa(e,a,n),Te(e,n),e}function tr(e,t,o,n){var a=t.current,s=Ce(),r=$t(a);return o=Wf(o),t.context===null?t.context=o:t.pendingContext=o,t=xt(s,r),t.payload={element:e},n=n===void 0?null:n,n!==null&&(t.callback=n),e=Bt(a,t,r),e!==null&&(Je(e,a,r,s),Xa(e,a,r)),r}function Rs(e){if(e=e.current,!e.child)return null;switch(e.child.tag){case 5:return e.child.stateNode;default:return e.child.stateNode}}function ad(e,t){if(e=e.memoizedState,e!==null&&e.dehydrated!==null){var o=e.retryLane;e.retryLane=o!==0&&o<t?o:t}}function cu(e,t){ad(e,t),(e=e.alternate)&&ad(e,t)}function dy(){return null}var Hf=typeof reportError=="function"?reportError:function(e){console.error(e)};function du(e){this._internalRoot=e}or.prototype.render=du.prototype.render=function(e){var t=this._internalRoot;if(t===null)throw Error(S(409));tr(e,t,null,null)};or.prototype.unmount=du.prototype.unmount=function(){var e=this._internalRoot;if(e!==null){this._internalRoot=null;var t=e.containerInfo;bo(function(){tr(null,e,null,null)}),t[Ct]=null}};function or(e){this._internalRoot=e}or.prototype.unstable_scheduleHydration=function(e){if(e){var t=Cp();e={blockedOn:null,target:e,priority:t};for(var o=0;o<Rt.length&&t!==0&&t<Rt[o].priority;o++);Rt.splice(o,0,e),o===0&&Pp(e)}};function mu(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11)}function nr(e){return!(!e||e.nodeType!==1&&e.nodeType!==9&&e.nodeType!==11&&(e.nodeType!==8||e.nodeValue!==" react-mount-point-unstable "))}function sd(){}function my(e,t,o,n,a){if(a){if(typeof n=="function"){var s=n;n=function(){var u=Rs(r);s.call(u)}}var r=Gf(t,n,e,0,null,!1,!1,"",sd);return e._reactRootContainer=r,e[Ct]=r.current,Jn(e.nodeType===8?e.parentNode:e),bo(),r}for(;a=e.lastChild;)e.removeChild(a);if(typeof n=="function"){var i=n;n=function(){var u=Rs(l);i.call(u)}}var l=uu(e,0,!1,null,null,!1,!1,"",sd);return e._reactRootContainer=l,e[Ct]=l.current,Jn(e.nodeType===8?e.parentNode:e),bo(function(){tr(t,l,o,n)}),l}function ar(e,t,o,n,a){var s=o._reactRootContainer;if(s){var r=s;if(typeof a=="function"){var i=a;a=function(){var l=Rs(r);i.call(l)}}tr(t,r,e,a)}else r=my(o,t,e,a,n);return Rs(r)}bp=function(e){switch(e.tag){case 3:var t=e.stateNode;if(t.current.memoizedState.isDehydrated){var o=jn(t.pendingLanes);o!==0&&(zl(t,o|1),Te(t,te()),!(V&6)&&(on=te()+500,Jt()))}break;case 13:bo(function(){var n=St(e,1);if(n!==null){var a=Ce();Je(n,e,1,a)}}),cu(e,1)}};Ml=function(e){if(e.tag===13){var t=St(e,134217728);if(t!==null){var o=Ce();Je(t,e,134217728,o)}cu(e,134217728)}};kp=function(e){if(e.tag===13){var t=$t(e),o=St(e,t);if(o!==null){var n=Ce();Je(o,e,t,n)}cu(e,t)}};Cp=function(){return _};Sp=function(e,t){var o=_;try{return _=e,t()}finally{_=o}};xi=function(e,t,o){switch(t){case"input":if(mi(e,o),t=o.name,o.type==="radio"&&t!=null){for(o=e;o.parentNode;)o=o.parentNode;for(o=o.querySelectorAll("input[name="+JSON.stringify(""+t)+'][type="radio"]'),t=0;t<o.length;t++){var n=o[t];if(n!==e&&n.form===e.form){var a=Ks(n);if(!a)throw Error(S(90));tp(n),mi(n,a)}}}break;case"textarea":np(e,o);break;case"select":t=o.value,t!=null&&Uo(e,!!o.multiple,t,!1)}};cp=su;dp=bo;var py={usingClientEntryPoint:!1,Events:[ha,zo,Ks,lp,up,su]},bn={findFiberByHostInstance:uo,bundleType:0,version:"18.3.1",rendererPackageName:"react-dom"},fy={bundleType:bn.bundleType,version:bn.version,rendererPackageName:bn.rendererPackageName,rendererConfig:bn.rendererConfig,overrideHookState:null,overrideHookStateDeletePath:null,overrideHookStateRenamePath:null,overrideProps:null,overridePropsDeletePath:null,overridePropsRenamePath:null,setErrorHandler:null,setSuspenseHandler:null,scheduleUpdate:null,currentDispatcherRef:jt.ReactCurrentDispatcher,findHostInstanceByFiber:function(e){return e=fp(e),e===null?null:e.stateNode},findFiberByHostInstance:bn.findFiberByHostInstance||dy,findHostInstancesForRefresh:null,scheduleRefresh:null,scheduleRoot:null,setRefreshHandler:null,getCurrentFiber:null,reconcilerVersion:"18.3.1-next-f1338f8080-20240426"};if(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__<"u"){var _a=__REACT_DEVTOOLS_GLOBAL_HOOK__;if(!_a.isDisabled&&_a.supportsFiber)try{$s=_a.inject(fy),it=_a}catch{}}Le.__SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED=py;Le.createPortal=function(e,t){var o=2<arguments.length&&arguments[2]!==void 0?arguments[2]:null;if(!mu(t))throw Error(S(200));return cy(e,t,null,o)};Le.createRoot=function(e,t){if(!mu(e))throw Error(S(299));var o=!1,n="",a=Hf;return t!=null&&(t.unstable_strictMode===!0&&(o=!0),t.identifierPrefix!==void 0&&(n=t.identifierPrefix),t.onRecoverableError!==void 0&&(a=t.onRecoverableError)),t=uu(e,1,!1,null,null,o,!1,n,a),e[Ct]=t.current,Jn(e.nodeType===8?e.parentNode:e),new du(t)};Le.findDOMNode=function(e){if(e==null)return null;if(e.nodeType===1)return e;var t=e._reactInternals;if(t===void 0)throw typeof e.render=="function"?Error(S(188)):(e=Object.keys(e).join(","),Error(S(268,e)));return e=fp(t),e=e===null?null:e.stateNode,e};Le.flushSync=function(e){return bo(e)};Le.hydrate=function(e,t,o){if(!nr(t))throw Error(S(200));return ar(null,e,t,!0,o)};Le.hydrateRoot=function(e,t,o){if(!mu(e))throw Error(S(405));var n=o!=null&&o.hydratedSources||null,a=!1,s="",r=Hf;if(o!=null&&(o.unstable_strictMode===!0&&(a=!0),o.identifierPrefix!==void 0&&(s=o.identifierPrefix),o.onRecoverableError!==void 0&&(r=o.onRecoverableError)),t=Gf(t,null,e,1,o??null,a,!1,s,r),e[Ct]=t.current,Jn(e),n)for(e=0;e<n.length;e++)o=n[e],a=o._getVersion,a=a(o._source),t.mutableSourceEagerHydrationData==null?t.mutableSourceEagerHydrationData=[o,a]:t.mutableSourceEagerHydrationData.push(o,a);return new or(t)};Le.render=function(e,t,o){if(!nr(t))throw Error(S(200));return ar(null,e,t,!1,o)};Le.unmountComponentAtNode=function(e){if(!nr(e))throw Error(S(40));return e._reactRootContainer?(bo(function(){ar(null,null,e,!1,function(){e._reactRootContainer=null,e[Ct]=null})}),!0):!1};Le.unstable_batchedUpdates=su;Le.unstable_renderSubtreeIntoContainer=function(e,t,o,n){if(!nr(o))throw Error(S(200));if(e==null||e._reactInternals===void 0)throw Error(S(38));return ar(e,t,o,!1,n)};Le.version="18.3.1-next-f1338f8080-20240426";function Kf(){if(!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__>"u"||typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE!="function"))try{__REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(Kf)}catch(e){console.error(e)}}Kf(),Hm.exports=Le;var hy=Hm.exports,rd=hy;si.createRoot=rd.createRoot,si.hydrateRoot=rd.hydrateRoot;function gy(e){if(typeof Proxy>"u")return e;const t=new Map,o=(...n)=>e(...n);return new Proxy(o,{get:(n,a)=>a==="create"?e:(t.has(a)||t.set(a,e(a)),t.get(a))})}function sr(e){return e!==null&&typeof e=="object"&&typeof e.start=="function"}const Zi=e=>Array.isArray(e);function Qf(e,t){if(!Array.isArray(t))return!1;const o=t.length;if(o!==e.length)return!1;for(let n=0;n<o;n++)if(t[n]!==e[n])return!1;return!0}function la(e){return typeof e=="string"||Array.isArray(e)}function id(e){const t=[{},{}];return e==null||e.values.forEach((o,n)=>{t[0][n]=o.get(),t[1][n]=o.getVelocity()}),t}function pu(e,t,o,n){if(typeof t=="function"){const[a,s]=id(n);t=t(o!==void 0?o:e.custom,a,s)}if(typeof t=="string"&&(t=e.variants&&e.variants[t]),typeof t=="function"){const[a,s]=id(n);t=t(o!==void 0?o:e.custom,a,s)}return t}function rr(e,t,o){const n=e.getProps();return pu(n,t,o!==void 0?o:n.custom,e)}const fu=["animate","whileInView","whileFocus","whileHover","whileTap","whileDrag","exit"],hu=["initial",...fu],va=["transformPerspective","x","y","z","translateX","translateY","translateZ","scale","scaleX","scaleY","rotate","rotateX","rotateY","rotateZ","skew","skewX","skewY"],So=new Set(va),ut=e=>e*1e3,ct=e=>e/1e3,vy={type:"spring",stiffness:500,damping:25,restSpeed:10},yy=e=>({type:"spring",stiffness:550,damping:e===0?2*Math.sqrt(550):30,restSpeed:10}),xy={type:"keyframes",duration:.8},wy={type:"keyframes",ease:[.25,.1,.35,1],duration:.3},by=(e,{keyframes:t})=>t.length>2?xy:So.has(e)?e.startsWith("scale")?yy(t[1]):vy:wy;function gu(e,t){return e?e[t]||e.default||e:void 0}const ky={useManualTiming:!1},Cy=e=>e!==null;function ir(e,{repeat:t,repeatType:o="loop"},n){const a=e.filter(Cy),s=t&&o!=="loop"&&t%2===1?0:a.length-1;return!s||n===void 0?a[s]:n}const pe=e=>e;function Sy(e){let t=new Set,o=new Set,n=!1,a=!1;const s=new WeakSet;let r={delta:0,timestamp:0,isProcessing:!1};function i(u){s.has(u)&&(l.schedule(u),e()),u(r)}const l={schedule:(u,d=!1,p=!1)=>{const v=p&&n?t:o;return d&&s.add(u),v.has(u)||v.add(u),u},cancel:u=>{o.delete(u),s.delete(u)},process:u=>{if(r=u,n){a=!0;return}n=!0,[t,o]=[o,t],o.clear(),t.forEach(i),n=!1,a&&(a=!1,l.process(u))}};return l}const Fa=["read","resolveKeyframes","update","preRender","render","postRender"],Py=40;function Yf(e,t){let o=!1,n=!0;const a={delta:0,timestamp:0,isProcessing:!1},s=()=>o=!0,r=Fa.reduce((h,f)=>(h[f]=Sy(s),h),{}),{read:i,resolveKeyframes:l,update:u,preRender:d,render:p,postRender:m}=r,v=()=>{const h=performance.now();o=!1,a.delta=n?1e3/60:Math.max(Math.min(h-a.timestamp,Py),1),a.timestamp=h,a.isProcessing=!0,i.process(a),l.process(a),u.process(a),d.process(a),p.process(a),m.process(a),a.isProcessing=!1,o&&t&&(n=!1,e(v))},x=()=>{o=!0,n=!0,a.isProcessing||e(v)};return{schedule:Fa.reduce((h,f)=>{const g=r[f];return h[f]=(w,k=!1,j=!1)=>(o||x(),g.schedule(w,k,j)),h},{}),cancel:h=>{for(let f=0;f<Fa.length;f++)r[Fa[f]].cancel(h)},state:a,steps:r}}const{schedule:O,cancel:tt,state:se,steps:Br}=Yf(typeof requestAnimationFrame<"u"?requestAnimationFrame:pe,!0),Xf=(e,t,o)=>(((1-3*o+3*t)*e+(3*o-6*t))*e+3*t)*e,jy=1e-7,Ey=12;function Ay(e,t,o,n,a){let s,r,i=0;do r=t+(o-t)/2,s=Xf(r,n,a)-e,s>0?o=r:t=r;while(Math.abs(s)>jy&&++i<Ey);return r}function ya(e,t,o,n){if(e===t&&o===n)return pe;const a=s=>Ay(s,0,1,e,o);return s=>s===0||s===1?s:Xf(a(s),t,n)}const Zf=e=>t=>t<=.5?e(2*t)/2:(2-e(2*(1-t)))/2,Jf=e=>t=>1-e(1-t),eh=ya(.33,1.53,.69,.99),vu=Jf(eh),th=Zf(vu),oh=e=>(e*=2)<1?.5*vu(e):.5*(2-Math.pow(2,-10*(e-1))),yu=e=>1-Math.sin(Math.acos(e)),nh=Jf(yu),ah=Zf(yu),sh=e=>/^0[^.\s]+$/u.test(e);function qy(e){return typeof e=="number"?e===0:e!==null?e==="none"||e==="0"||sh(e):!0}let Ty=pe,rh=pe;const ih=e=>/^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(e),lh=e=>t=>typeof t=="string"&&t.startsWith(e),uh=lh("--"),zy=lh("var(--"),xu=e=>zy(e)?My.test(e.split("/*")[0].trim()):!1,My=/var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu,Ny=/^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u;function Ry(e){const t=Ny.exec(e);if(!t)return[,];const[,o,n,a]=t;return[`--${o??n}`,a]}function ch(e,t,o=1){const[n,a]=Ry(e);if(!n)return;const s=window.getComputedStyle(t).getPropertyValue(n);if(s){const r=s.trim();return ih(r)?parseFloat(r):r}return xu(a)?ch(a,t,o+1):a}const Kt=(e,t,o)=>o>t?t:o<e?e:o,dn={test:e=>typeof e=="number",parse:parseFloat,transform:e=>e},ua={...dn,transform:e=>Kt(0,1,e)},Ba={...dn,default:1},xa=e=>({test:t=>typeof t=="string"&&t.endsWith(e)&&t.split(" ").length===1,parse:parseFloat,transform:t=>`${t}${e}`}),qt=xa("deg"),dt=xa("%"),z=xa("px"),Dy=xa("vh"),Ly=xa("vw"),ld={...dt,parse:e=>dt.parse(e)/100,transform:e=>dt.transform(e*100)},Oy=new Set(["width","height","top","left","right","bottom","x","y","translateX","translateY"]),ud=e=>e===dn||e===z,cd=(e,t)=>parseFloat(e.split(", ")[t]),dd=(e,t)=>(o,{transform:n})=>{if(n==="none"||!n)return 0;const a=n.match(/^matrix3d\((.+)\)$/u);if(a)return cd(a[1],t);{const s=n.match(/^matrix\((.+)\)$/u);return s?cd(s[1],e):0}},Vy=new Set(["x","y","z"]),Iy=va.filter(e=>!Vy.has(e));function _y(e){const t=[];return Iy.forEach(o=>{const n=e.getValue(o);n!==void 0&&(t.push([o,n.get()]),n.set(o.startsWith("scale")?1:0))}),t}const nn={width:({x:e},{paddingLeft:t="0",paddingRight:o="0"})=>e.max-e.min-parseFloat(t)-parseFloat(o),height:({y:e},{paddingTop:t="0",paddingBottom:o="0"})=>e.max-e.min-parseFloat(t)-parseFloat(o),top:(e,{top:t})=>parseFloat(t),left:(e,{left:t})=>parseFloat(t),bottom:({y:e},{top:t})=>parseFloat(t)+(e.max-e.min),right:({x:e},{left:t})=>parseFloat(t)+(e.max-e.min),x:dd(4,13),y:dd(5,14)};nn.translateX=nn.x;nn.translateY=nn.y;const dh=e=>t=>t.test(e),Fy={test:e=>e==="auto",parse:e=>e},mh=[dn,z,dt,qt,Ly,Dy,Fy],md=e=>mh.find(dh(e)),go=new Set;let Ji=!1,el=!1;function ph(){if(el){const e=Array.from(go).filter(n=>n.needsMeasurement),t=new Set(e.map(n=>n.element)),o=new Map;t.forEach(n=>{const a=_y(n);a.length&&(o.set(n,a),n.render())}),e.forEach(n=>n.measureInitialState()),t.forEach(n=>{n.render();const a=o.get(n);a&&a.forEach(([s,r])=>{var i;(i=n.getValue(s))===null||i===void 0||i.set(r)})}),e.forEach(n=>n.measureEndState()),e.forEach(n=>{n.suspendedScrollY!==void 0&&window.scrollTo(0,n.suspendedScrollY)})}el=!1,Ji=!1,go.forEach(e=>e.complete()),go.clear()}function fh(){go.forEach(e=>{e.readKeyframes(),e.needsMeasurement&&(el=!0)})}function By(){fh(),ph()}class wu{constructor(t,o,n,a,s,r=!1){this.isComplete=!1,this.isAsync=!1,this.needsMeasurement=!1,this.isScheduled=!1,this.unresolvedKeyframes=[...t],this.onComplete=o,this.name=n,this.motionValue=a,this.element=s,this.isAsync=r}scheduleResolve(){this.isScheduled=!0,this.isAsync?(go.add(this),Ji||(Ji=!0,O.read(fh),O.resolveKeyframes(ph))):(this.readKeyframes(),this.complete())}readKeyframes(){const{unresolvedKeyframes:t,name:o,element:n,motionValue:a}=this;for(let s=0;s<t.length;s++)if(t[s]===null)if(s===0){const r=a==null?void 0:a.get(),i=t[t.length-1];if(r!==void 0)t[0]=r;else if(n&&o){const l=n.readValue(o,i);l!=null&&(t[0]=l)}t[0]===void 0&&(t[0]=i),a&&r===void 0&&a.set(t[0])}else t[s]=t[s-1]}setFinalKeyframe(){}measureInitialState(){}renderEndStyles(){}measureEndState(){}complete(){this.isComplete=!0,this.onComplete(this.unresolvedKeyframes,this.finalKeyframe),go.delete(this)}cancel(){this.isComplete||(this.isScheduled=!1,go.delete(this))}resume(){this.isComplete||this.scheduleResolve()}}const _n=e=>Math.round(e*1e5)/1e5,bu=/-?(?:\d+(?:\.\d+)?|\.\d+)/gu;function Uy(e){return e==null}const $y=/^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu,ku=(e,t)=>o=>!!(typeof o=="string"&&$y.test(o)&&o.startsWith(e)||t&&!Uy(o)&&Object.prototype.hasOwnProperty.call(o,t)),hh=(e,t,o)=>n=>{if(typeof n!="string")return n;const[a,s,r,i]=n.match(bu);return{[e]:parseFloat(a),[t]:parseFloat(s),[o]:parseFloat(r),alpha:i!==void 0?parseFloat(i):1}},Wy=e=>Kt(0,255,e),Ur={...dn,transform:e=>Math.round(Wy(e))},po={test:ku("rgb","red"),parse:hh("red","green","blue"),transform:({red:e,green:t,blue:o,alpha:n=1})=>"rgba("+Ur.transform(e)+", "+Ur.transform(t)+", "+Ur.transform(o)+", "+_n(ua.transform(n))+")"};function Gy(e){let t="",o="",n="",a="";return e.length>5?(t=e.substring(1,3),o=e.substring(3,5),n=e.substring(5,7),a=e.substring(7,9)):(t=e.substring(1,2),o=e.substring(2,3),n=e.substring(3,4),a=e.substring(4,5),t+=t,o+=o,n+=n,a+=a),{red:parseInt(t,16),green:parseInt(o,16),blue:parseInt(n,16),alpha:a?parseInt(a,16)/255:1}}const tl={test:ku("#"),parse:Gy,transform:po.transform},Vo={test:ku("hsl","hue"),parse:hh("hue","saturation","lightness"),transform:({hue:e,saturation:t,lightness:o,alpha:n=1})=>"hsla("+Math.round(e)+", "+dt.transform(_n(t))+", "+dt.transform(_n(o))+", "+_n(ua.transform(n))+")"},xe={test:e=>po.test(e)||tl.test(e)||Vo.test(e),parse:e=>po.test(e)?po.parse(e):Vo.test(e)?Vo.parse(e):tl.parse(e),transform:e=>typeof e=="string"?e:e.hasOwnProperty("red")?po.transform(e):Vo.transform(e)},Hy=/(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;function Ky(e){var t,o;return isNaN(e)&&typeof e=="string"&&(((t=e.match(bu))===null||t===void 0?void 0:t.length)||0)+(((o=e.match(Hy))===null||o===void 0?void 0:o.length)||0)>0}const gh="number",vh="color",Qy="var",Yy="var(",pd="${}",Xy=/var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;function ca(e){const t=e.toString(),o=[],n={color:[],number:[],var:[]},a=[];let s=0;const i=t.replace(Xy,l=>(xe.test(l)?(n.color.push(s),a.push(vh),o.push(xe.parse(l))):l.startsWith(Yy)?(n.var.push(s),a.push(Qy),o.push(l)):(n.number.push(s),a.push(gh),o.push(parseFloat(l))),++s,pd)).split(pd);return{values:o,split:i,indexes:n,types:a}}function yh(e){return ca(e).values}function xh(e){const{split:t,types:o}=ca(e),n=t.length;return a=>{let s="";for(let r=0;r<n;r++)if(s+=t[r],a[r]!==void 0){const i=o[r];i===gh?s+=_n(a[r]):i===vh?s+=xe.transform(a[r]):s+=a[r]}return s}}const Zy=e=>typeof e=="number"?0:e;function Jy(e){const t=yh(e);return xh(e)(t.map(Zy))}const Qt={test:Ky,parse:yh,createTransformer:xh,getAnimatableNone:Jy},e1=new Set(["brightness","contrast","saturate","opacity"]);function t1(e){const[t,o]=e.slice(0,-1).split("(");if(t==="drop-shadow")return e;const[n]=o.match(bu)||[];if(!n)return e;const a=o.replace(n,"");let s=e1.has(t)?1:0;return n!==o&&(s*=100),t+"("+s+a+")"}const o1=/\b([a-z-]*)\(.*?\)/gu,ol={...Qt,getAnimatableNone:e=>{const t=e.match(o1);return t?t.map(t1).join(" "):e}},n1={borderWidth:z,borderTopWidth:z,borderRightWidth:z,borderBottomWidth:z,borderLeftWidth:z,borderRadius:z,radius:z,borderTopLeftRadius:z,borderTopRightRadius:z,borderBottomRightRadius:z,borderBottomLeftRadius:z,width:z,maxWidth:z,height:z,maxHeight:z,top:z,right:z,bottom:z,left:z,padding:z,paddingTop:z,paddingRight:z,paddingBottom:z,paddingLeft:z,margin:z,marginTop:z,marginRight:z,marginBottom:z,marginLeft:z,backgroundPositionX:z,backgroundPositionY:z},a1={rotate:qt,rotateX:qt,rotateY:qt,rotateZ:qt,scale:Ba,scaleX:Ba,scaleY:Ba,scaleZ:Ba,skew:qt,skewX:qt,skewY:qt,distance:z,translateX:z,translateY:z,translateZ:z,x:z,y:z,z,perspective:z,transformPerspective:z,opacity:ua,originX:ld,originY:ld,originZ:z},fd={...dn,transform:Math.round},Cu={...n1,...a1,zIndex:fd,size:z,fillOpacity:ua,strokeOpacity:ua,numOctaves:fd},s1={...Cu,color:xe,backgroundColor:xe,outlineColor:xe,fill:xe,stroke:xe,borderColor:xe,borderTopColor:xe,borderRightColor:xe,borderBottomColor:xe,borderLeftColor:xe,filter:ol,WebkitFilter:ol},Su=e=>s1[e];function wh(e,t){let o=Su(e);return o!==ol&&(o=Qt),o.getAnimatableNone?o.getAnimatableNone(t):void 0}const r1=new Set(["auto","none","0"]);function i1(e,t,o){let n=0,a;for(;n<e.length&&!a;){const s=e[n];typeof s=="string"&&!r1.has(s)&&ca(s).values.length&&(a=e[n]),n++}if(a&&o)for(const s of t)e[s]=wh(o,a)}class bh extends wu{constructor(t,o,n,a,s){super(t,o,n,a,s,!0)}readKeyframes(){const{unresolvedKeyframes:t,element:o,name:n}=this;if(!o||!o.current)return;super.readKeyframes();for(let l=0;l<t.length;l++){let u=t[l];if(typeof u=="string"&&(u=u.trim(),xu(u))){const d=ch(u,o.current);d!==void 0&&(t[l]=d),l===t.length-1&&(this.finalKeyframe=u)}}if(this.resolveNoneKeyframes(),!Oy.has(n)||t.length!==2)return;const[a,s]=t,r=md(a),i=md(s);if(r!==i)if(ud(r)&&ud(i))for(let l=0;l<t.length;l++){const u=t[l];typeof u=="string"&&(t[l]=parseFloat(u))}else this.needsMeasurement=!0}resolveNoneKeyframes(){const{unresolvedKeyframes:t,name:o}=this,n=[];for(let a=0;a<t.length;a++)qy(t[a])&&n.push(a);n.length&&i1(t,n,o)}measureInitialState(){const{element:t,unresolvedKeyframes:o,name:n}=this;if(!t||!t.current)return;n==="height"&&(this.suspendedScrollY=window.pageYOffset),this.measuredOrigin=nn[n](t.measureViewportBox(),window.getComputedStyle(t.current)),o[0]=this.measuredOrigin;const a=o[o.length-1];a!==void 0&&t.getValue(n,a).jump(a,!1)}measureEndState(){var t;const{element:o,name:n,unresolvedKeyframes:a}=this;if(!o||!o.current)return;const s=o.getValue(n);s&&s.jump(this.measuredOrigin,!1);const r=a.length-1,i=a[r];a[r]=nn[n](o.measureViewportBox(),window.getComputedStyle(o.current)),i!==null&&this.finalKeyframe===void 0&&(this.finalKeyframe=i),!((t=this.removedTransforms)===null||t===void 0)&&t.length&&this.removedTransforms.forEach(([l,u])=>{o.getValue(l).set(u)}),this.resolveNoneKeyframes()}}function lr(e){return typeof e=="function"}let as;function l1(){as=void 0}const mt={now:()=>(as===void 0&&mt.set(se.isProcessing||ky.useManualTiming?se.timestamp:performance.now()),as),set:e=>{as=e,queueMicrotask(l1)}},hd=(e,t)=>t==="zIndex"?!1:!!(typeof e=="number"||Array.isArray(e)||typeof e=="string"&&(Qt.test(e)||e==="0")&&!e.startsWith("url("));function u1(e){const t=e[0];if(e.length===1)return!0;for(let o=0;o<e.length;o++)if(e[o]!==t)return!0}function c1(e,t,o,n){const a=e[0];if(a===null)return!1;if(t==="display"||t==="visibility")return!0;const s=e[e.length-1],r=hd(a,t),i=hd(s,t);return!r||!i?!1:u1(e)||(o==="spring"||lr(o))&&n}const d1=40;class kh{constructor({autoplay:t=!0,delay:o=0,type:n="keyframes",repeat:a=0,repeatDelay:s=0,repeatType:r="loop",...i}){this.isStopped=!1,this.hasAttemptedResolve=!1,this.createdAt=mt.now(),this.options={autoplay:t,delay:o,type:n,repeat:a,repeatDelay:s,repeatType:r,...i},this.updateFinishedPromise()}calcStartTime(){return this.resolvedAt?this.resolvedAt-this.createdAt>d1?this.resolvedAt:this.createdAt:this.createdAt}get resolved(){return!this._resolved&&!this.hasAttemptedResolve&&By(),this._resolved}onKeyframesResolved(t,o){this.resolvedAt=mt.now(),this.hasAttemptedResolve=!0;const{name:n,type:a,velocity:s,delay:r,onComplete:i,onUpdate:l,isGenerator:u}=this.options;if(!u&&!c1(t,n,a,s))if(r)this.options.duration=0;else{l==null||l(ir(t,this.options,o)),i==null||i(),this.resolveFinishedPromise();return}const d=this.initPlayback(t,o);d!==!1&&(this._resolved={keyframes:t,finalKeyframe:o,...d},this.onPostResolved())}onPostResolved(){}then(t,o){return this.currentFinishedPromise.then(t,o)}flatten(){this.options.type="keyframes",this.options.ease="linear"}updateFinishedPromise(){this.currentFinishedPromise=new Promise(t=>{this.resolveFinishedPromise=t})}}function Pu(e,t){return t?e*(1e3/t):0}const m1=5;function Ch(e,t,o){const n=Math.max(t-m1,0);return Pu(o-e(n),t-n)}const $r=.001,p1=.01,f1=10,h1=.05,g1=1;function v1({duration:e=800,bounce:t=.25,velocity:o=0,mass:n=1}){let a,s,r=1-t;r=Kt(h1,g1,r),e=Kt(p1,f1,ct(e)),r<1?(a=u=>{const d=u*r,p=d*e,m=d-o,v=nl(u,r),x=Math.exp(-p);return $r-m/v*x},s=u=>{const p=u*r*e,m=p*o+o,v=Math.pow(r,2)*Math.pow(u,2)*e,x=Math.exp(-p),y=nl(Math.pow(u,2),r);return(-a(u)+$r>0?-1:1)*((m-v)*x)/y}):(a=u=>{const d=Math.exp(-u*e),p=(u-o)*e+1;return-$r+d*p},s=u=>{const d=Math.exp(-u*e),p=(o-u)*(e*e);return d*p});const i=5/e,l=x1(a,s,i);if(e=ut(e),isNaN(l))return{stiffness:100,damping:10,duration:e};{const u=Math.pow(l,2)*n;return{stiffness:u,damping:r*2*Math.sqrt(n*u),duration:e}}}const y1=12;function x1(e,t,o){let n=o;for(let a=1;a<y1;a++)n=n-e(n)/t(n);return n}function nl(e,t){return e*Math.sqrt(1-t*t)}const w1=["duration","bounce"],b1=["stiffness","damping","mass"];function gd(e,t){return t.some(o=>e[o]!==void 0)}function k1(e){let t={velocity:0,stiffness:100,damping:10,mass:1,isResolvedFromDuration:!1,...e};if(!gd(e,b1)&&gd(e,w1)){const o=v1(e);t={...t,...o,mass:1},t.isResolvedFromDuration=!0}return t}function ju({keyframes:e,restDelta:t,restSpeed:o,...n}){const a=e[0],s=e[e.length-1],r={done:!1,value:a},{stiffness:i,damping:l,mass:u,duration:d,velocity:p,isResolvedFromDuration:m}=k1({...n,velocity:-ct(n.velocity||0)}),v=p||0,x=l/(2*Math.sqrt(i*u)),y=s-a,b=ct(Math.sqrt(i/u)),h=Math.abs(y)<5;o||(o=h?.01:2),t||(t=h?.005:.5);let f;if(x<1){const g=nl(b,x);f=w=>{const k=Math.exp(-x*b*w);return s-k*((v+x*b*y)/g*Math.sin(g*w)+y*Math.cos(g*w))}}else if(x===1)f=g=>s-Math.exp(-b*g)*(y+(v+b*y)*g);else{const g=b*Math.sqrt(x*x-1);f=w=>{const k=Math.exp(-x*b*w),j=Math.min(g*w,300);return s-k*((v+x*b*y)*Math.sinh(j)+g*y*Math.cosh(j))/g}}return{calculatedDuration:m&&d||null,next:g=>{const w=f(g);if(m)r.done=g>=d;else{let k=0;x<1&&(k=g===0?ut(v):Ch(f,g,w));const j=Math.abs(k)<=o,A=Math.abs(s-w)<=t;r.done=j&&A}return r.value=r.done?s:w,r}}}function vd({keyframes:e,velocity:t=0,power:o=.8,timeConstant:n=325,bounceDamping:a=10,bounceStiffness:s=500,modifyTarget:r,min:i,max:l,restDelta:u=.5,restSpeed:d}){const p=e[0],m={done:!1,value:p},v=P=>i!==void 0&&P<i||l!==void 0&&P>l,x=P=>i===void 0?l:l===void 0||Math.abs(i-P)<Math.abs(l-P)?i:l;let y=o*t;const b=p+y,h=r===void 0?b:r(b);h!==b&&(y=h-p);const f=P=>-y*Math.exp(-P/n),g=P=>h+f(P),w=P=>{const M=f(P),T=g(P);m.done=Math.abs(M)<=u,m.value=m.done?h:T};let k,j;const A=P=>{v(m.value)&&(k=P,j=ju({keyframes:[m.value,x(m.value)],velocity:Ch(g,P,m.value),damping:a,stiffness:s,restDelta:u,restSpeed:d}))};return A(0),{calculatedDuration:null,next:P=>{let M=!1;return!j&&k===void 0&&(M=!0,w(P),A(P)),k!==void 0&&P>=k?j.next(P-k):(!M&&w(P),m)}}}const C1=ya(.42,0,1,1),S1=ya(0,0,.58,1),Sh=ya(.42,0,.58,1),Ph=e=>Array.isArray(e)&&typeof e[0]!="number",Eu=e=>Array.isArray(e)&&typeof e[0]=="number",P1={linear:pe,easeIn:C1,easeInOut:Sh,easeOut:S1,circIn:yu,circInOut:ah,circOut:nh,backIn:vu,backInOut:th,backOut:eh,anticipate:oh},yd=e=>{if(Eu(e)){rh(e.length===4);const[t,o,n,a]=e;return ya(t,o,n,a)}else if(typeof e=="string")return P1[e];return e},j1=(e,t)=>o=>t(e(o)),wt=(...e)=>e.reduce(j1),Yt=(e,t,o)=>{const n=t-e;return n===0?1:(o-e)/n},H=(e,t,o)=>e+(t-e)*o;function Wr(e,t,o){return o<0&&(o+=1),o>1&&(o-=1),o<1/6?e+(t-e)*6*o:o<1/2?t:o<2/3?e+(t-e)*(2/3-o)*6:e}function E1({hue:e,saturation:t,lightness:o,alpha:n}){e/=360,t/=100,o/=100;let a=0,s=0,r=0;if(!t)a=s=r=o;else{const i=o<.5?o*(1+t):o+t-o*t,l=2*o-i;a=Wr(l,i,e+1/3),s=Wr(l,i,e),r=Wr(l,i,e-1/3)}return{red:Math.round(a*255),green:Math.round(s*255),blue:Math.round(r*255),alpha:n}}function Ds(e,t){return o=>o>0?t:e}const Gr=(e,t,o)=>{const n=e*e,a=o*(t*t-n)+n;return a<0?0:Math.sqrt(a)},A1=[tl,po,Vo],q1=e=>A1.find(t=>t.test(e));function xd(e){const t=q1(e);if(!t)return!1;let o=t.parse(e);return t===Vo&&(o=E1(o)),o}const wd=(e,t)=>{const o=xd(e),n=xd(t);if(!o||!n)return Ds(e,t);const a={...o};return s=>(a.red=Gr(o.red,n.red,s),a.green=Gr(o.green,n.green,s),a.blue=Gr(o.blue,n.blue,s),a.alpha=H(o.alpha,n.alpha,s),po.transform(a))},al=new Set(["none","hidden"]);function T1(e,t){return al.has(e)?o=>o<=0?e:t:o=>o>=1?t:e}function z1(e,t){return o=>H(e,t,o)}function Au(e){return typeof e=="number"?z1:typeof e=="string"?xu(e)?Ds:xe.test(e)?wd:R1:Array.isArray(e)?jh:typeof e=="object"?xe.test(e)?wd:M1:Ds}function jh(e,t){const o=[...e],n=o.length,a=e.map((s,r)=>Au(s)(s,t[r]));return s=>{for(let r=0;r<n;r++)o[r]=a[r](s);return o}}function M1(e,t){const o={...e,...t},n={};for(const a in o)e[a]!==void 0&&t[a]!==void 0&&(n[a]=Au(e[a])(e[a],t[a]));return a=>{for(const s in n)o[s]=n[s](a);return o}}function N1(e,t){var o;const n=[],a={color:0,var:0,number:0};for(let s=0;s<t.values.length;s++){const r=t.types[s],i=e.indexes[r][a[r]],l=(o=e.values[i])!==null&&o!==void 0?o:0;n[s]=l,a[r]++}return n}const R1=(e,t)=>{const o=Qt.createTransformer(t),n=ca(e),a=ca(t);return n.indexes.var.length===a.indexes.var.length&&n.indexes.color.length===a.indexes.color.length&&n.indexes.number.length>=a.indexes.number.length?al.has(e)&&!a.values.length||al.has(t)&&!n.values.length?T1(e,t):wt(jh(N1(n,a),a.values),o):Ds(e,t)};function Eh(e,t,o){return typeof e=="number"&&typeof t=="number"&&typeof o=="number"?H(e,t,o):Au(e)(e,t)}function D1(e,t,o){const n=[],a=o||Eh,s=e.length-1;for(let r=0;r<s;r++){let i=a(e[r],e[r+1]);if(t){const l=Array.isArray(t)?t[r]||pe:t;i=wt(l,i)}n.push(i)}return n}function qu(e,t,{clamp:o=!0,ease:n,mixer:a}={}){const s=e.length;if(rh(s===t.length),s===1)return()=>t[0];if(s===2&&e[0]===e[1])return()=>t[1];e[0]>e[s-1]&&(e=[...e].reverse(),t=[...t].reverse());const r=D1(t,n,a),i=r.length,l=u=>{let d=0;if(i>1)for(;d<e.length-2&&!(u<e[d+1]);d++);const p=Yt(e[d],e[d+1],u);return r[d](p)};return o?u=>l(Kt(e[0],e[s-1],u)):l}function Ah(e,t){const o=e[e.length-1];for(let n=1;n<=t;n++){const a=Yt(0,t,n);e.push(H(o,1,a))}}function Tu(e){const t=[0];return Ah(t,e.length-1),t}function L1(e,t){return e.map(o=>o*t)}function O1(e,t){return e.map(()=>t||Sh).splice(0,e.length-1)}function Ls({duration:e=300,keyframes:t,times:o,ease:n="easeInOut"}){const a=Ph(n)?n.map(yd):yd(n),s={done:!1,value:t[0]},r=L1(o&&o.length===t.length?o:Tu(t),e),i=qu(r,t,{ease:Array.isArray(a)?a:O1(t,a)});return{calculatedDuration:e,next:l=>(s.value=i(l),s.done=l>=e,s)}}const sl=2e4;function qh(e){let t=0;const o=50;let n=e.next(t);for(;!n.done&&t<sl;)t+=o,n=e.next(t);return t>=sl?1/0:t}const V1=e=>{const t=({timestamp:o})=>e(o);return{start:()=>O.update(t,!0),stop:()=>tt(t),now:()=>se.isProcessing?se.timestamp:mt.now()}},I1={decay:vd,inertia:vd,tween:Ls,keyframes:Ls,spring:ju},_1=e=>e/100;class ur extends kh{constructor(t){super(t),this.holdTime=null,this.cancelTime=null,this.currentTime=0,this.playbackSpeed=1,this.pendingPlayState="running",this.startTime=null,this.state="idle",this.stop=()=>{if(this.resolver.cancel(),this.isStopped=!0,this.state==="idle")return;this.teardown();const{onStop:l}=this.options;l&&l()};const{name:o,motionValue:n,element:a,keyframes:s}=this.options,r=(a==null?void 0:a.KeyframeResolver)||wu,i=(l,u)=>this.onKeyframesResolved(l,u);this.resolver=new r(s,i,o,n,a),this.resolver.scheduleResolve()}flatten(){super.flatten(),this._resolved&&Object.assign(this._resolved,this.initPlayback(this._resolved.keyframes))}initPlayback(t){const{type:o="keyframes",repeat:n=0,repeatDelay:a=0,repeatType:s,velocity:r=0}=this.options,i=lr(o)?o:I1[o]||Ls;let l,u;i!==Ls&&typeof t[0]!="number"&&(l=wt(_1,Eh(t[0],t[1])),t=[0,100]);const d=i({...this.options,keyframes:t});s==="mirror"&&(u=i({...this.options,keyframes:[...t].reverse(),velocity:-r})),d.calculatedDuration===null&&(d.calculatedDuration=qh(d));const{calculatedDuration:p}=d,m=p+a,v=m*(n+1)-a;return{generator:d,mirroredGenerator:u,mapPercentToKeyframes:l,calculatedDuration:p,resolvedDuration:m,totalDuration:v}}onPostResolved(){const{autoplay:t=!0}=this.options;this.play(),this.pendingPlayState==="paused"||!t?this.pause():this.state=this.pendingPlayState}tick(t,o=!1){const{resolved:n}=this;if(!n){const{keyframes:P}=this.options;return{done:!0,value:P[P.length-1]}}const{finalKeyframe:a,generator:s,mirroredGenerator:r,mapPercentToKeyframes:i,keyframes:l,calculatedDuration:u,totalDuration:d,resolvedDuration:p}=n;if(this.startTime===null)return s.next(0);const{delay:m,repeat:v,repeatType:x,repeatDelay:y,onUpdate:b}=this.options;this.speed>0?this.startTime=Math.min(this.startTime,t):this.speed<0&&(this.startTime=Math.min(t-d/this.speed,this.startTime)),o?this.currentTime=t:this.holdTime!==null?this.currentTime=this.holdTime:this.currentTime=Math.round(t-this.startTime)*this.speed;const h=this.currentTime-m*(this.speed>=0?1:-1),f=this.speed>=0?h<0:h>d;this.currentTime=Math.max(h,0),this.state==="finished"&&this.holdTime===null&&(this.currentTime=d);let g=this.currentTime,w=s;if(v){const P=Math.min(this.currentTime,d)/p;let M=Math.floor(P),T=P%1;!T&&P>=1&&(T=1),T===1&&M--,M=Math.min(M,v+1),!!(M%2)&&(x==="reverse"?(T=1-T,y&&(T-=y/p)):x==="mirror"&&(w=r)),g=Kt(0,1,T)*p}const k=f?{done:!1,value:l[0]}:w.next(g);i&&(k.value=i(k.value));let{done:j}=k;!f&&u!==null&&(j=this.speed>=0?this.currentTime>=d:this.currentTime<=0);const A=this.holdTime===null&&(this.state==="finished"||this.state==="running"&&j);return A&&a!==void 0&&(k.value=ir(l,this.options,a)),b&&b(k.value),A&&this.finish(),k}get duration(){const{resolved:t}=this;return t?ct(t.calculatedDuration):0}get time(){return ct(this.currentTime)}set time(t){t=ut(t),this.currentTime=t,this.holdTime!==null||this.speed===0?this.holdTime=t:this.driver&&(this.startTime=this.driver.now()-t/this.speed)}get speed(){return this.playbackSpeed}set speed(t){const o=this.playbackSpeed!==t;this.playbackSpeed=t,o&&(this.time=ct(this.currentTime))}play(){if(this.resolver.isScheduled||this.resolver.resume(),!this._resolved){this.pendingPlayState="running";return}if(this.isStopped)return;const{driver:t=V1,onPlay:o,startTime:n}=this.options;this.driver||(this.driver=t(s=>this.tick(s))),o&&o();const a=this.driver.now();this.holdTime!==null?this.startTime=a-this.holdTime:this.startTime?this.state==="finished"&&(this.startTime=a):this.startTime=n??this.calcStartTime(),this.state==="finished"&&this.updateFinishedPromise(),this.cancelTime=this.startTime,this.holdTime=null,this.state="running",this.driver.start()}pause(){var t;if(!this._resolved){this.pendingPlayState="paused";return}this.state="paused",this.holdTime=(t=this.currentTime)!==null&&t!==void 0?t:0}complete(){this.state!=="running"&&this.play(),this.pendingPlayState=this.state="finished",this.holdTime=null}finish(){this.teardown(),this.state="finished";const{onComplete:t}=this.options;t&&t()}cancel(){this.cancelTime!==null&&this.tick(this.cancelTime),this.teardown(),this.updateFinishedPromise()}teardown(){this.state="idle",this.stopDriver(),this.resolveFinishedPromise(),this.updateFinishedPromise(),this.startTime=this.cancelTime=null,this.resolver.cancel()}stopDriver(){this.driver&&(this.driver.stop(),this.driver=void 0)}sample(t){return this.startTime=0,this.tick(t,!0)}}function F1(e){return new ur(e)}const B1=new Set(["opacity","clipPath","filter","transform"]),U1=10,$1=(e,t)=>{let o="";const n=Math.max(Math.round(t/U1),2);for(let a=0;a<n;a++)o+=e(Yt(0,n-1,a))+", ";return`linear(${o.substring(0,o.length-2)})`};function zu(e){let t;return()=>(t===void 0&&(t=e()),t)}const W1={linearEasing:void 0};function G1(e,t){const o=zu(e);return()=>{var n;return(n=W1[t])!==null&&n!==void 0?n:o()}}const Os=G1(()=>{try{document.createElement("div").animate({opacity:0},{easing:"linear(0, 1)"})}catch{return!1}return!0},"linearEasing");function Th(e){return!!(typeof e=="function"&&Os()||!e||typeof e=="string"&&(e in rl||Os())||Eu(e)||Array.isArray(e)&&e.every(Th))}const An=([e,t,o,n])=>`cubic-bezier(${e}, ${t}, ${o}, ${n})`,rl={linear:"linear",ease:"ease",easeIn:"ease-in",easeOut:"ease-out",easeInOut:"ease-in-out",circIn:An([0,.65,.55,1]),circOut:An([.55,0,1,.45]),backIn:An([.31,.01,.66,-.59]),backOut:An([.33,1.53,.69,.99])};function zh(e,t){if(e)return typeof e=="function"&&Os()?$1(e,t):Eu(e)?An(e):Array.isArray(e)?e.map(o=>zh(o,t)||rl.easeOut):rl[e]}function H1(e,t,o,{delay:n=0,duration:a=300,repeat:s=0,repeatType:r="loop",ease:i="easeInOut",times:l}={}){const u={[t]:o};l&&(u.offset=l);const d=zh(i,a);return Array.isArray(d)&&(u.easing=d),e.animate(u,{delay:n,duration:a,easing:Array.isArray(d)?"linear":d,fill:"both",iterations:s+1,direction:r==="reverse"?"alternate":"normal"})}function bd(e,t){e.timeline=t,e.onfinish=null}const K1=zu(()=>Object.hasOwnProperty.call(Element.prototype,"animate")),Vs=10,Q1=2e4;function Y1(e){return lr(e.type)||e.type==="spring"||!Th(e.ease)}function X1(e,t){const o=new ur({...t,keyframes:e,repeat:0,delay:0,isGenerator:!0});let n={done:!1,value:e[0]};const a=[];let s=0;for(;!n.done&&s<Q1;)n=o.sample(s),a.push(n.value),s+=Vs;return{times:void 0,keyframes:a,duration:s-Vs,ease:"linear"}}const Mh={anticipate:oh,backInOut:th,circInOut:ah};function Z1(e){return e in Mh}class kd extends kh{constructor(t){super(t);const{name:o,motionValue:n,element:a,keyframes:s}=this.options;this.resolver=new bh(s,(r,i)=>this.onKeyframesResolved(r,i),o,n,a),this.resolver.scheduleResolve()}initPlayback(t,o){var n;let{duration:a=300,times:s,ease:r,type:i,motionValue:l,name:u,startTime:d}=this.options;if(!(!((n=l.owner)===null||n===void 0)&&n.current))return!1;if(typeof r=="string"&&Os()&&Z1(r)&&(r=Mh[r]),Y1(this.options)){const{onComplete:m,onUpdate:v,motionValue:x,element:y,...b}=this.options,h=X1(t,b);t=h.keyframes,t.length===1&&(t[1]=t[0]),a=h.duration,s=h.times,r=h.ease,i="keyframes"}const p=H1(l.owner.current,u,t,{...this.options,duration:a,times:s,ease:r});return p.startTime=d??this.calcStartTime(),this.pendingTimeline?(bd(p,this.pendingTimeline),this.pendingTimeline=void 0):p.onfinish=()=>{const{onComplete:m}=this.options;l.set(ir(t,this.options,o)),m&&m(),this.cancel(),this.resolveFinishedPromise()},{animation:p,duration:a,times:s,type:i,ease:r,keyframes:t}}get duration(){const{resolved:t}=this;if(!t)return 0;const{duration:o}=t;return ct(o)}get time(){const{resolved:t}=this;if(!t)return 0;const{animation:o}=t;return ct(o.currentTime||0)}set time(t){const{resolved:o}=this;if(!o)return;const{animation:n}=o;n.currentTime=ut(t)}get speed(){const{resolved:t}=this;if(!t)return 1;const{animation:o}=t;return o.playbackRate}set speed(t){const{resolved:o}=this;if(!o)return;const{animation:n}=o;n.playbackRate=t}get state(){const{resolved:t}=this;if(!t)return"idle";const{animation:o}=t;return o.playState}get startTime(){const{resolved:t}=this;if(!t)return null;const{animation:o}=t;return o.startTime}attachTimeline(t){if(!this._resolved)this.pendingTimeline=t;else{const{resolved:o}=this;if(!o)return pe;const{animation:n}=o;bd(n,t)}return pe}play(){if(this.isStopped)return;const{resolved:t}=this;if(!t)return;const{animation:o}=t;o.playState==="finished"&&this.updateFinishedPromise(),o.play()}pause(){const{resolved:t}=this;if(!t)return;const{animation:o}=t;o.pause()}stop(){if(this.resolver.cancel(),this.isStopped=!0,this.state==="idle")return;this.resolveFinishedPromise(),this.updateFinishedPromise();const{resolved:t}=this;if(!t)return;const{animation:o,keyframes:n,duration:a,type:s,ease:r,times:i}=t;if(o.playState==="idle"||o.playState==="finished")return;if(this.time){const{motionValue:u,onUpdate:d,onComplete:p,element:m,...v}=this.options,x=new ur({...v,keyframes:n,duration:a,type:s,ease:r,times:i,isGenerator:!0}),y=ut(this.time);u.setWithVelocity(x.sample(y-Vs).value,x.sample(y).value,Vs)}const{onStop:l}=this.options;l&&l(),this.cancel()}complete(){const{resolved:t}=this;t&&t.animation.finish()}cancel(){const{resolved:t}=this;t&&t.animation.cancel()}static supports(t){const{motionValue:o,name:n,repeatDelay:a,repeatType:s,damping:r,type:i}=t;return K1()&&n&&B1.has(n)&&o&&o.owner&&o.owner.current instanceof HTMLElement&&!o.owner.getProps().onUpdate&&!a&&s!=="mirror"&&r!==0&&i!=="inertia"}}const Nh=zu(()=>window.ScrollTimeline!==void 0);class Rh{constructor(t){this.stop=()=>this.runAll("stop"),this.animations=t.filter(Boolean)}then(t,o){return Promise.all(this.animations).then(t).catch(o)}getAll(t){return this.animations[0][t]}setAll(t,o){for(let n=0;n<this.animations.length;n++)this.animations[n][t]=o}attachTimeline(t,o){const n=this.animations.map(a=>Nh()&&a.attachTimeline?a.attachTimeline(t):o(a));return()=>{n.forEach((a,s)=>{a&&a(),this.animations[s].stop()})}}get time(){return this.getAll("time")}set time(t){this.setAll("time",t)}get speed(){return this.getAll("speed")}set speed(t){this.setAll("speed",t)}get startTime(){return this.getAll("startTime")}get duration(){let t=0;for(let o=0;o<this.animations.length;o++)t=Math.max(t,this.animations[o].duration);return t}runAll(t){this.animations.forEach(o=>o[t]())}flatten(){this.runAll("flatten")}play(){this.runAll("play")}pause(){this.runAll("pause")}cancel(){this.runAll("cancel")}complete(){this.runAll("complete")}}function J1({when:e,delay:t,delayChildren:o,staggerChildren:n,staggerDirection:a,repeat:s,repeatType:r,repeatDelay:i,from:l,elapsed:u,...d}){return!!Object.keys(d).length}const Mu=(e,t,o,n={},a,s)=>r=>{const i=gu(n,e)||{},l=i.delay||n.delay||0;let{elapsed:u=0}=n;u=u-ut(l);let d={keyframes:Array.isArray(o)?o:[null,o],ease:"easeOut",velocity:t.getVelocity(),...i,delay:-u,onUpdate:m=>{t.set(m),i.onUpdate&&i.onUpdate(m)},onComplete:()=>{r(),i.onComplete&&i.onComplete()},name:e,motionValue:t,element:s?void 0:a};J1(i)||(d={...d,...by(e,d)}),d.duration&&(d.duration=ut(d.duration)),d.repeatDelay&&(d.repeatDelay=ut(d.repeatDelay)),d.from!==void 0&&(d.keyframes[0]=d.from);let p=!1;if((d.type===!1||d.duration===0&&!d.repeatDelay)&&(d.duration=0,d.delay===0&&(p=!0)),p&&!s&&t.get()!==void 0){const m=ir(d.keyframes,i);if(m!==void 0)return O.update(()=>{d.onUpdate(m),d.onComplete()}),new Rh([])}return!s&&kd.supports(d)?new kd(d):new ur(d)},ex=e=>!!(e&&typeof e=="object"&&e.mix&&e.toValue),tx=e=>Zi(e)?e[e.length-1]||0:e;function Nu(e,t){e.indexOf(t)===-1&&e.push(t)}function cr(e,t){const o=e.indexOf(t);o>-1&&e.splice(o,1)}class Ru{constructor(){this.subscriptions=[]}add(t){return Nu(this.subscriptions,t),()=>cr(this.subscriptions,t)}notify(t,o,n){const a=this.subscriptions.length;if(a)if(a===1)this.subscriptions[0](t,o,n);else for(let s=0;s<a;s++){const r=this.subscriptions[s];r&&r(t,o,n)}}getSize(){return this.subscriptions.length}clear(){this.subscriptions.length=0}}const Cd=30,ox=e=>!isNaN(parseFloat(e)),Fn={current:void 0};class nx{constructor(t,o={}){this.version="11.11.17",this.canTrackVelocity=null,this.events={},this.updateAndNotify=(n,a=!0)=>{const s=mt.now();this.updatedAt!==s&&this.setPrevFrameValue(),this.prev=this.current,this.setCurrent(n),this.current!==this.prev&&this.events.change&&this.events.change.notify(this.current),a&&this.events.renderRequest&&this.events.renderRequest.notify(this.current)},this.hasAnimated=!1,this.setCurrent(t),this.owner=o.owner}setCurrent(t){this.current=t,this.updatedAt=mt.now(),this.canTrackVelocity===null&&t!==void 0&&(this.canTrackVelocity=ox(this.current))}setPrevFrameValue(t=this.current){this.prevFrameValue=t,this.prevUpdatedAt=this.updatedAt}onChange(t){return this.on("change",t)}on(t,o){this.events[t]||(this.events[t]=new Ru);const n=this.events[t].add(o);return t==="change"?()=>{n(),O.read(()=>{this.events.change.getSize()||this.stop()})}:n}clearListeners(){for(const t in this.events)this.events[t].clear()}attach(t,o){this.passiveEffect=t,this.stopPassiveEffect=o}set(t,o=!0){!o||!this.passiveEffect?this.updateAndNotify(t,o):this.passiveEffect(t,this.updateAndNotify)}setWithVelocity(t,o,n){this.set(o),this.prev=void 0,this.prevFrameValue=t,this.prevUpdatedAt=this.updatedAt-n}jump(t,o=!0){this.updateAndNotify(t),this.prev=t,this.prevUpdatedAt=this.prevFrameValue=void 0,o&&this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}get(){return Fn.current&&Fn.current.push(this),this.current}getPrevious(){return this.prev}getVelocity(){const t=mt.now();if(!this.canTrackVelocity||this.prevFrameValue===void 0||t-this.updatedAt>Cd)return 0;const o=Math.min(this.updatedAt-this.prevUpdatedAt,Cd);return Pu(parseFloat(this.current)-parseFloat(this.prevFrameValue),o)}start(t){return this.stop(),new Promise(o=>{this.hasAnimated=!0,this.animation=t(o),this.events.animationStart&&this.events.animationStart.notify()}).then(()=>{this.events.animationComplete&&this.events.animationComplete.notify(),this.clearAnimation()})}stop(){this.animation&&(this.animation.stop(),this.events.animationCancel&&this.events.animationCancel.notify()),this.clearAnimation()}isAnimating(){return!!this.animation}clearAnimation(){delete this.animation}destroy(){this.clearListeners(),this.stop(),this.stopPassiveEffect&&this.stopPassiveEffect()}}function rt(e,t){return new nx(e,t)}function ax(e,t,o){e.hasValue(t)?e.getValue(t).set(o):e.addValue(t,rt(o))}function sx(e,t){const o=rr(e,t);let{transitionEnd:n={},transition:a={},...s}=o||{};s={...s,...n};for(const r in s){const i=tx(s[r]);ax(e,r,i)}}const Du=e=>e.replace(/([a-z])([A-Z])/gu,"$1-$2").toLowerCase(),rx="framerAppearId",Dh="data-"+Du(rx);function Lh(e){return e.props[Dh]}const ae=e=>!!(e&&e.getVelocity);function ix(e){return!!(ae(e)&&e.add)}function il(e,t){const o=e.getValue("willChange");if(ix(o))return o.add(t)}function lx({protectedKeys:e,needsAnimating:t},o){const n=e.hasOwnProperty(o)&&t[o]!==!0;return t[o]=!1,n}function Lu(e,t,{delay:o=0,transitionOverride:n,type:a}={}){var s;let{transition:r=e.getDefaultTransition(),transitionEnd:i,...l}=t;n&&(r=n);const u=[],d=a&&e.animationState&&e.animationState.getState()[a];for(const p in l){const m=e.getValue(p,(s=e.latestValues[p])!==null&&s!==void 0?s:null),v=l[p];if(v===void 0||d&&lx(d,p))continue;const x={delay:o,...gu(r||{},p)};let y=!1;if(window.MotionHandoffAnimation){const h=Lh(e);if(h){const f=window.MotionHandoffAnimation(h,p,O);f!==null&&(x.startTime=f,y=!0)}}il(e,p),m.start(Mu(p,m,v,e.shouldReduceMotion&&So.has(p)?{type:!1}:x,e,y));const b=m.animation;b&&u.push(b)}return i&&Promise.all(u).then(()=>{O.update(()=>{i&&sx(e,i)})}),u}function ll(e,t,o={}){var n;const a=rr(e,t,o.type==="exit"?(n=e.presenceContext)===null||n===void 0?void 0:n.custom:void 0);let{transition:s=e.getDefaultTransition()||{}}=a||{};o.transitionOverride&&(s=o.transitionOverride);const r=a?()=>Promise.all(Lu(e,a,o)):()=>Promise.resolve(),i=e.variantChildren&&e.variantChildren.size?(u=0)=>{const{delayChildren:d=0,staggerChildren:p,staggerDirection:m}=s;return ux(e,t,d+u,p,m,o)}:()=>Promise.resolve(),{when:l}=s;if(l){const[u,d]=l==="beforeChildren"?[r,i]:[i,r];return u().then(()=>d())}else return Promise.all([r(),i(o.delay)])}function ux(e,t,o=0,n=0,a=1,s){const r=[],i=(e.variantChildren.size-1)*n,l=a===1?(u=0)=>u*n:(u=0)=>i-u*n;return Array.from(e.variantChildren).sort(cx).forEach((u,d)=>{u.notify("AnimationStart",t),r.push(ll(u,t,{...s,delay:o+l(d)}).then(()=>u.notify("AnimationComplete",t)))}),Promise.all(r)}function cx(e,t){return e.sortNodePosition(t)}function dx(e,t,o={}){e.notify("AnimationStart",t);let n;if(Array.isArray(t)){const a=t.map(s=>ll(e,s,o));n=Promise.all(a)}else if(typeof t=="string")n=ll(e,t,o);else{const a=typeof t=="function"?rr(e,t,o.custom):t;n=Promise.all(Lu(e,a,o))}return n.then(()=>{e.notify("AnimationComplete",t)})}const mx=hu.length;function Oh(e){if(!e)return;if(!e.isControllingVariants){const o=e.parent?Oh(e.parent)||{}:{};return e.props.initial!==void 0&&(o.initial=e.props.initial),o}const t={};for(let o=0;o<mx;o++){const n=hu[o],a=e.props[n];(la(a)||a===!1)&&(t[n]=a)}return t}const px=[...fu].reverse(),fx=fu.length;function hx(e){return t=>Promise.all(t.map(({animation:o,options:n})=>dx(e,o,n)))}function gx(e){let t=hx(e),o=Sd(),n=!0;const a=l=>(u,d)=>{var p;const m=rr(e,d,l==="exit"?(p=e.presenceContext)===null||p===void 0?void 0:p.custom:void 0);if(m){const{transition:v,transitionEnd:x,...y}=m;u={...u,...y,...x}}return u};function s(l){t=l(e)}function r(l){const{props:u}=e,d=Oh(e.parent)||{},p=[],m=new Set;let v={},x=1/0;for(let b=0;b<fx;b++){const h=px[b],f=o[h],g=u[h]!==void 0?u[h]:d[h],w=la(g),k=h===l?f.isActive:null;k===!1&&(x=b);let j=g===d[h]&&g!==u[h]&&w;if(j&&n&&e.manuallyAnimateOnMount&&(j=!1),f.protectedKeys={...v},!f.isActive&&k===null||!g&&!f.prevProp||sr(g)||typeof g=="boolean")continue;const A=vx(f.prevProp,g);let P=A||h===l&&f.isActive&&!j&&w||b>x&&w,M=!1;const T=Array.isArray(g)?g:[g];let B=T.reduce(a(h),{});k===!1&&(B={});const{prevResolvedValues:Ve={}}=f,pt={...Ve,...B},Et=X=>{P=!0,m.has(X)&&(M=!0,m.delete(X)),f.needsAnimating[X]=!0;const E=e.getValue(X);E&&(E.liveStyle=!1)};for(const X in pt){const E=B[X],N=Ve[X];if(v.hasOwnProperty(X))continue;let D=!1;Zi(E)&&Zi(N)?D=!Qf(E,N):D=E!==N,D?E!=null?Et(X):m.add(X):E!==void 0&&m.has(X)?Et(X):f.protectedKeys[X]=!0}f.prevProp=g,f.prevResolvedValues=B,f.isActive&&(v={...v,...B}),n&&e.blockInitialAnimation&&(P=!1),P&&(!(j&&A)||M)&&p.push(...T.map(X=>({animation:X,options:{type:h}})))}if(m.size){const b={};m.forEach(h=>{const f=e.getBaseTarget(h),g=e.getValue(h);g&&(g.liveStyle=!0),b[h]=f??null}),p.push({animation:b})}let y=!!p.length;return n&&(u.initial===!1||u.initial===u.animate)&&!e.manuallyAnimateOnMount&&(y=!1),n=!1,y?t(p):Promise.resolve()}function i(l,u){var d;if(o[l].isActive===u)return Promise.resolve();(d=e.variantChildren)===null||d===void 0||d.forEach(m=>{var v;return(v=m.animationState)===null||v===void 0?void 0:v.setActive(l,u)}),o[l].isActive=u;const p=r(l);for(const m in o)o[m].protectedKeys={};return p}return{animateChanges:r,setActive:i,setAnimateFunction:s,getState:()=>o,reset:()=>{o=Sd(),n=!0}}}function vx(e,t){return typeof t=="string"?t!==e:Array.isArray(t)?!Qf(t,e):!1}function ao(e=!1){return{isActive:e,protectedKeys:{},needsAnimating:{},prevResolvedValues:{}}}function Sd(){return{animate:ao(!0),whileInView:ao(),whileHover:ao(),whileTap:ao(),whileDrag:ao(),whileFocus:ao(),exit:ao()}}class eo{constructor(t){this.isMounted=!1,this.node=t}update(){}}class yx extends eo{constructor(t){super(t),t.animationState||(t.animationState=gx(t))}updateAnimationControlsSubscription(){const{animate:t}=this.node.getProps();sr(t)&&(this.unmountControls=t.subscribe(this.node))}mount(){this.updateAnimationControlsSubscription()}update(){const{animate:t}=this.node.getProps(),{animate:o}=this.node.prevProps||{};t!==o&&this.updateAnimationControlsSubscription()}unmount(){var t;this.node.animationState.reset(),(t=this.unmountControls)===null||t===void 0||t.call(this)}}let xx=0;class wx extends eo{constructor(){super(...arguments),this.id=xx++}update(){if(!this.node.presenceContext)return;const{isPresent:t,onExitComplete:o}=this.node.presenceContext,{isPresent:n}=this.node.prevPresenceContext||{};if(!this.node.animationState||t===n)return;const a=this.node.animationState.setActive("exit",!t);o&&!t&&a.then(()=>o(this.id))}mount(){const{register:t}=this.node.presenceContext||{};t&&(this.unmount=t(this.id))}unmount(){}}const bx={animation:{Feature:yx},exit:{Feature:wx}},Vh=e=>e.pointerType==="mouse"?typeof e.button!="number"||e.button<=0:e.isPrimary!==!1;function dr(e,t="page"){return{point:{x:e[`${t}X`],y:e[`${t}Y`]}}}const kx=e=>t=>Vh(t)&&e(t,dr(t));function yt(e,t,o,n={passive:!0}){return e.addEventListener(t,o,n),()=>e.removeEventListener(t,o)}function bt(e,t,o,n){return yt(e,t,kx(o),n)}const Pd=(e,t)=>Math.abs(e-t);function Cx(e,t){const o=Pd(e.x,t.x),n=Pd(e.y,t.y);return Math.sqrt(o**2+n**2)}class Ih{constructor(t,o,{transformPagePoint:n,contextWindow:a,dragSnapToOrigin:s=!1}={}){if(this.startEvent=null,this.lastMoveEvent=null,this.lastMoveEventInfo=null,this.handlers={},this.contextWindow=window,this.updatePoint=()=>{if(!(this.lastMoveEvent&&this.lastMoveEventInfo))return;const p=Kr(this.lastMoveEventInfo,this.history),m=this.startEvent!==null,v=Cx(p.offset,{x:0,y:0})>=3;if(!m&&!v)return;const{point:x}=p,{timestamp:y}=se;this.history.push({...x,timestamp:y});const{onStart:b,onMove:h}=this.handlers;m||(b&&b(this.lastMoveEvent,p),this.startEvent=this.lastMoveEvent),h&&h(this.lastMoveEvent,p)},this.handlePointerMove=(p,m)=>{this.lastMoveEvent=p,this.lastMoveEventInfo=Hr(m,this.transformPagePoint),O.update(this.updatePoint,!0)},this.handlePointerUp=(p,m)=>{this.end();const{onEnd:v,onSessionEnd:x,resumeAnimation:y}=this.handlers;if(this.dragSnapToOrigin&&y&&y(),!(this.lastMoveEvent&&this.lastMoveEventInfo))return;const b=Kr(p.type==="pointercancel"?this.lastMoveEventInfo:Hr(m,this.transformPagePoint),this.history);this.startEvent&&v&&v(p,b),x&&x(p,b)},!Vh(t))return;this.dragSnapToOrigin=s,this.handlers=o,this.transformPagePoint=n,this.contextWindow=a||window;const r=dr(t),i=Hr(r,this.transformPagePoint),{point:l}=i,{timestamp:u}=se;this.history=[{...l,timestamp:u}];const{onSessionStart:d}=o;d&&d(t,Kr(i,this.history)),this.removeListeners=wt(bt(this.contextWindow,"pointermove",this.handlePointerMove),bt(this.contextWindow,"pointerup",this.handlePointerUp),bt(this.contextWindow,"pointercancel",this.handlePointerUp))}updateHandlers(t){this.handlers=t}end(){this.removeListeners&&this.removeListeners(),tt(this.updatePoint)}}function Hr(e,t){return t?{point:t(e.point)}:e}function jd(e,t){return{x:e.x-t.x,y:e.y-t.y}}function Kr({point:e},t){return{point:e,delta:jd(e,_h(t)),offset:jd(e,Sx(t)),velocity:Px(t,.1)}}function Sx(e){return e[0]}function _h(e){return e[e.length-1]}function Px(e,t){if(e.length<2)return{x:0,y:0};let o=e.length-1,n=null;const a=_h(e);for(;o>=0&&(n=e[o],!(a.timestamp-n.timestamp>ut(t)));)o--;if(!n)return{x:0,y:0};const s=ct(a.timestamp-n.timestamp);if(s===0)return{x:0,y:0};const r={x:(a.x-n.x)/s,y:(a.y-n.y)/s};return r.x===1/0&&(r.x=0),r.y===1/0&&(r.y=0),r}function Fh(e){let t=null;return()=>{const o=()=>{t=null};return t===null?(t=e,o):!1}}const Ed=Fh("dragHorizontal"),Ad=Fh("dragVertical");function Bh(e){let t=!1;if(e==="y")t=Ad();else if(e==="x")t=Ed();else{const o=Ed(),n=Ad();o&&n?t=()=>{o(),n()}:(o&&o(),n&&n())}return t}function Uh(){const e=Bh(!0);return e?(e(),!1):!0}function Io(e){return e&&typeof e=="object"&&Object.prototype.hasOwnProperty.call(e,"current")}const $h=1e-4,jx=1-$h,Ex=1+$h,Wh=.01,Ax=0-Wh,qx=0+Wh;function De(e){return e.max-e.min}function Tx(e,t,o){return Math.abs(e-t)<=o}function qd(e,t,o,n=.5){e.origin=n,e.originPoint=H(t.min,t.max,e.origin),e.scale=De(o)/De(t),e.translate=H(o.min,o.max,e.origin)-e.originPoint,(e.scale>=jx&&e.scale<=Ex||isNaN(e.scale))&&(e.scale=1),(e.translate>=Ax&&e.translate<=qx||isNaN(e.translate))&&(e.translate=0)}function Bn(e,t,o,n){qd(e.x,t.x,o.x,n?n.originX:void 0),qd(e.y,t.y,o.y,n?n.originY:void 0)}function Td(e,t,o){e.min=o.min+t.min,e.max=e.min+De(t)}function zx(e,t,o){Td(e.x,t.x,o.x),Td(e.y,t.y,o.y)}function zd(e,t,o){e.min=t.min-o.min,e.max=e.min+De(t)}function Un(e,t,o){zd(e.x,t.x,o.x),zd(e.y,t.y,o.y)}function Mx(e,{min:t,max:o},n){return t!==void 0&&e<t?e=n?H(t,e,n.min):Math.max(e,t):o!==void 0&&e>o&&(e=n?H(o,e,n.max):Math.min(e,o)),e}function Md(e,t,o){return{min:t!==void 0?e.min+t:void 0,max:o!==void 0?e.max+o-(e.max-e.min):void 0}}function Nx(e,{top:t,left:o,bottom:n,right:a}){return{x:Md(e.x,o,a),y:Md(e.y,t,n)}}function Nd(e,t){let o=t.min-e.min,n=t.max-e.max;return t.max-t.min<e.max-e.min&&([o,n]=[n,o]),{min:o,max:n}}function Rx(e,t){return{x:Nd(e.x,t.x),y:Nd(e.y,t.y)}}function Dx(e,t){let o=.5;const n=De(e),a=De(t);return a>n?o=Yt(t.min,t.max-n,e.min):n>a&&(o=Yt(e.min,e.max-a,t.min)),Kt(0,1,o)}function Lx(e,t){const o={};return t.min!==void 0&&(o.min=t.min-e.min),t.max!==void 0&&(o.max=t.max-e.min),o}const ul=.35;function Ox(e=ul){return e===!1?e=0:e===!0&&(e=ul),{x:Rd(e,"left","right"),y:Rd(e,"top","bottom")}}function Rd(e,t,o){return{min:Dd(e,t),max:Dd(e,o)}}function Dd(e,t){return typeof e=="number"?e:e[t]||0}const Ld=()=>({translate:0,scale:1,origin:0,originPoint:0}),_o=()=>({x:Ld(),y:Ld()}),Od=()=>({min:0,max:0}),Z=()=>({x:Od(),y:Od()});function Fe(e){return[e("x"),e("y")]}function Gh({top:e,left:t,right:o,bottom:n}){return{x:{min:t,max:o},y:{min:e,max:n}}}function Vx({x:e,y:t}){return{top:t.min,right:e.max,bottom:t.max,left:e.min}}function Ix(e,t){if(!t)return e;const o=t({x:e.left,y:e.top}),n=t({x:e.right,y:e.bottom});return{top:o.y,left:o.x,bottom:n.y,right:n.x}}function Qr(e){return e===void 0||e===1}function cl({scale:e,scaleX:t,scaleY:o}){return!Qr(e)||!Qr(t)||!Qr(o)}function io(e){return cl(e)||Hh(e)||e.z||e.rotate||e.rotateX||e.rotateY||e.skewX||e.skewY}function Hh(e){return Vd(e.x)||Vd(e.y)}function Vd(e){return e&&e!=="0%"}function Is(e,t,o){const n=e-o,a=t*n;return o+a}function Id(e,t,o,n,a){return a!==void 0&&(e=Is(e,a,n)),Is(e,o,n)+t}function dl(e,t=0,o=1,n,a){e.min=Id(e.min,t,o,n,a),e.max=Id(e.max,t,o,n,a)}function Kh(e,{x:t,y:o}){dl(e.x,t.translate,t.scale,t.originPoint),dl(e.y,o.translate,o.scale,o.originPoint)}const _d=.999999999999,Fd=1.0000000000001;function _x(e,t,o,n=!1){const a=o.length;if(!a)return;t.x=t.y=1;let s,r;for(let i=0;i<a;i++){s=o[i],r=s.projectionDelta;const{visualElement:l}=s.options;l&&l.props.style&&l.props.style.display==="contents"||(n&&s.options.layoutScroll&&s.scroll&&s!==s.root&&Bo(e,{x:-s.scroll.offset.x,y:-s.scroll.offset.y}),r&&(t.x*=r.x.scale,t.y*=r.y.scale,Kh(e,r)),n&&io(s.latestValues)&&Bo(e,s.latestValues))}t.x<Fd&&t.x>_d&&(t.x=1),t.y<Fd&&t.y>_d&&(t.y=1)}function Fo(e,t){e.min=e.min+t,e.max=e.max+t}function Bd(e,t,o,n,a=.5){const s=H(e.min,e.max,a);dl(e,t,o,s,n)}function Bo(e,t){Bd(e.x,t.x,t.scaleX,t.scale,t.originX),Bd(e.y,t.y,t.scaleY,t.scale,t.originY)}function Qh(e,t){return Gh(Ix(e.getBoundingClientRect(),t))}function Fx(e,t,o){const n=Qh(e,o),{scroll:a}=t;return a&&(Fo(n.x,a.offset.x),Fo(n.y,a.offset.y)),n}const Yh=({current:e})=>e?e.ownerDocument.defaultView:null,Bx=new WeakMap;class Ux{constructor(t){this.openGlobalLock=null,this.isDragging=!1,this.currentDirection=null,this.originPoint={x:0,y:0},this.constraints=!1,this.hasMutatedConstraints=!1,this.elastic=Z(),this.visualElement=t}start(t,{snapToCursor:o=!1}={}){const{presenceContext:n}=this.visualElement;if(n&&n.isPresent===!1)return;const a=d=>{const{dragSnapToOrigin:p}=this.getProps();p?this.pauseAnimation():this.stopAnimation(),o&&this.snapToCursor(dr(d,"page").point)},s=(d,p)=>{const{drag:m,dragPropagation:v,onDragStart:x}=this.getProps();if(m&&!v&&(this.openGlobalLock&&this.openGlobalLock(),this.openGlobalLock=Bh(m),!this.openGlobalLock))return;this.isDragging=!0,this.currentDirection=null,this.resolveConstraints(),this.visualElement.projection&&(this.visualElement.projection.isAnimationBlocked=!0,this.visualElement.projection.target=void 0),Fe(b=>{let h=this.getAxisMotionValue(b).get()||0;if(dt.test(h)){const{projection:f}=this.visualElement;if(f&&f.layout){const g=f.layout.layoutBox[b];g&&(h=De(g)*(parseFloat(h)/100))}}this.originPoint[b]=h}),x&&O.postRender(()=>x(d,p)),il(this.visualElement,"transform");const{animationState:y}=this.visualElement;y&&y.setActive("whileDrag",!0)},r=(d,p)=>{const{dragPropagation:m,dragDirectionLock:v,onDirectionLock:x,onDrag:y}=this.getProps();if(!m&&!this.openGlobalLock)return;const{offset:b}=p;if(v&&this.currentDirection===null){this.currentDirection=$x(b),this.currentDirection!==null&&x&&x(this.currentDirection);return}this.updateAxis("x",p.point,b),this.updateAxis("y",p.point,b),this.visualElement.render(),y&&y(d,p)},i=(d,p)=>this.stop(d,p),l=()=>Fe(d=>{var p;return this.getAnimationState(d)==="paused"&&((p=this.getAxisMotionValue(d).animation)===null||p===void 0?void 0:p.play())}),{dragSnapToOrigin:u}=this.getProps();this.panSession=new Ih(t,{onSessionStart:a,onStart:s,onMove:r,onSessionEnd:i,resumeAnimation:l},{transformPagePoint:this.visualElement.getTransformPagePoint(),dragSnapToOrigin:u,contextWindow:Yh(this.visualElement)})}stop(t,o){const n=this.isDragging;if(this.cancel(),!n)return;const{velocity:a}=o;this.startAnimation(a);const{onDragEnd:s}=this.getProps();s&&O.postRender(()=>s(t,o))}cancel(){this.isDragging=!1;const{projection:t,animationState:o}=this.visualElement;t&&(t.isAnimationBlocked=!1),this.panSession&&this.panSession.end(),this.panSession=void 0;const{dragPropagation:n}=this.getProps();!n&&this.openGlobalLock&&(this.openGlobalLock(),this.openGlobalLock=null),o&&o.setActive("whileDrag",!1)}updateAxis(t,o,n){const{drag:a}=this.getProps();if(!n||!Ua(t,a,this.currentDirection))return;const s=this.getAxisMotionValue(t);let r=this.originPoint[t]+n[t];this.constraints&&this.constraints[t]&&(r=Mx(r,this.constraints[t],this.elastic[t])),s.set(r)}resolveConstraints(){var t;const{dragConstraints:o,dragElastic:n}=this.getProps(),a=this.visualElement.projection&&!this.visualElement.projection.layout?this.visualElement.projection.measure(!1):(t=this.visualElement.projection)===null||t===void 0?void 0:t.layout,s=this.constraints;o&&Io(o)?this.constraints||(this.constraints=this.resolveRefConstraints()):o&&a?this.constraints=Nx(a.layoutBox,o):this.constraints=!1,this.elastic=Ox(n),s!==this.constraints&&a&&this.constraints&&!this.hasMutatedConstraints&&Fe(r=>{this.constraints!==!1&&this.getAxisMotionValue(r)&&(this.constraints[r]=Lx(a.layoutBox[r],this.constraints[r]))})}resolveRefConstraints(){const{dragConstraints:t,onMeasureDragConstraints:o}=this.getProps();if(!t||!Io(t))return!1;const n=t.current,{projection:a}=this.visualElement;if(!a||!a.layout)return!1;const s=Fx(n,a.root,this.visualElement.getTransformPagePoint());let r=Rx(a.layout.layoutBox,s);if(o){const i=o(Vx(r));this.hasMutatedConstraints=!!i,i&&(r=Gh(i))}return r}startAnimation(t){const{drag:o,dragMomentum:n,dragElastic:a,dragTransition:s,dragSnapToOrigin:r,onDragTransitionEnd:i}=this.getProps(),l=this.constraints||{},u=Fe(d=>{if(!Ua(d,o,this.currentDirection))return;let p=l&&l[d]||{};r&&(p={min:0,max:0});const m=a?200:1e6,v=a?40:1e7,x={type:"inertia",velocity:n?t[d]:0,bounceStiffness:m,bounceDamping:v,timeConstant:750,restDelta:1,restSpeed:10,...s,...p};return this.startAxisValueAnimation(d,x)});return Promise.all(u).then(i)}startAxisValueAnimation(t,o){const n=this.getAxisMotionValue(t);return il(this.visualElement,t),n.start(Mu(t,n,0,o,this.visualElement,!1))}stopAnimation(){Fe(t=>this.getAxisMotionValue(t).stop())}pauseAnimation(){Fe(t=>{var o;return(o=this.getAxisMotionValue(t).animation)===null||o===void 0?void 0:o.pause()})}getAnimationState(t){var o;return(o=this.getAxisMotionValue(t).animation)===null||o===void 0?void 0:o.state}getAxisMotionValue(t){const o=`_drag${t.toUpperCase()}`,n=this.visualElement.getProps(),a=n[o];return a||this.visualElement.getValue(t,(n.initial?n.initial[t]:void 0)||0)}snapToCursor(t){Fe(o=>{const{drag:n}=this.getProps();if(!Ua(o,n,this.currentDirection))return;const{projection:a}=this.visualElement,s=this.getAxisMotionValue(o);if(a&&a.layout){const{min:r,max:i}=a.layout.layoutBox[o];s.set(t[o]-H(r,i,.5))}})}scalePositionWithinConstraints(){if(!this.visualElement.current)return;const{drag:t,dragConstraints:o}=this.getProps(),{projection:n}=this.visualElement;if(!Io(o)||!n||!this.constraints)return;this.stopAnimation();const a={x:0,y:0};Fe(r=>{const i=this.getAxisMotionValue(r);if(i&&this.constraints!==!1){const l=i.get();a[r]=Dx({min:l,max:l},this.constraints[r])}});const{transformTemplate:s}=this.visualElement.getProps();this.visualElement.current.style.transform=s?s({},""):"none",n.root&&n.root.updateScroll(),n.updateLayout(),this.resolveConstraints(),Fe(r=>{if(!Ua(r,t,null))return;const i=this.getAxisMotionValue(r),{min:l,max:u}=this.constraints[r];i.set(H(l,u,a[r]))})}addListeners(){if(!this.visualElement.current)return;Bx.set(this.visualElement,this);const t=this.visualElement.current,o=bt(t,"pointerdown",l=>{const{drag:u,dragListener:d=!0}=this.getProps();u&&d&&this.start(l)}),n=()=>{const{dragConstraints:l}=this.getProps();Io(l)&&l.current&&(this.constraints=this.resolveRefConstraints())},{projection:a}=this.visualElement,s=a.addEventListener("measure",n);a&&!a.layout&&(a.root&&a.root.updateScroll(),a.updateLayout()),O.read(n);const r=yt(window,"resize",()=>this.scalePositionWithinConstraints()),i=a.addEventListener("didUpdate",({delta:l,hasLayoutChanged:u})=>{this.isDragging&&u&&(Fe(d=>{const p=this.getAxisMotionValue(d);p&&(this.originPoint[d]+=l[d].translate,p.set(p.get()+l[d].translate))}),this.visualElement.render())});return()=>{r(),o(),s(),i&&i()}}getProps(){const t=this.visualElement.getProps(),{drag:o=!1,dragDirectionLock:n=!1,dragPropagation:a=!1,dragConstraints:s=!1,dragElastic:r=ul,dragMomentum:i=!0}=t;return{...t,drag:o,dragDirectionLock:n,dragPropagation:a,dragConstraints:s,dragElastic:r,dragMomentum:i}}}function Ua(e,t,o){return(t===!0||t===e)&&(o===null||o===e)}function $x(e,t=10){let o=null;return Math.abs(e.y)>t?o="y":Math.abs(e.x)>t&&(o="x"),o}class Wx extends eo{constructor(t){super(t),this.removeGroupControls=pe,this.removeListeners=pe,this.controls=new Ux(t)}mount(){const{dragControls:t}=this.node.getProps();t&&(this.removeGroupControls=t.subscribe(this.controls)),this.removeListeners=this.controls.addListeners()||pe}unmount(){this.removeGroupControls(),this.removeListeners()}}const Ud=e=>(t,o)=>{e&&O.postRender(()=>e(t,o))};class Gx extends eo{constructor(){super(...arguments),this.removePointerDownListener=pe}onPointerDown(t){this.session=new Ih(t,this.createPanHandlers(),{transformPagePoint:this.node.getTransformPagePoint(),contextWindow:Yh(this.node)})}createPanHandlers(){const{onPanSessionStart:t,onPanStart:o,onPan:n,onPanEnd:a}=this.node.getProps();return{onSessionStart:Ud(t),onStart:Ud(o),onMove:n,onEnd:(s,r)=>{delete this.session,a&&O.postRender(()=>a(s,r))}}}mount(){this.removePointerDownListener=bt(this.node.current,"pointerdown",t=>this.onPointerDown(t))}update(){this.session&&this.session.updateHandlers(this.createPanHandlers())}unmount(){this.removePointerDownListener(),this.session&&this.session.end()}}const mr=C.createContext(null);function Hx(){const e=C.useContext(mr);if(e===null)return[!0,null];const{isPresent:t,onExitComplete:o,register:n}=e,a=C.useId();C.useEffect(()=>n(a),[]);const s=C.useCallback(()=>o&&o(a),[a,o]);return!t&&o?[!1,s]:[!0]}const Ou=C.createContext({}),Xh=C.createContext({}),ss={hasAnimatedSinceResize:!0,hasEverUpdated:!1};function $d(e,t){return t.max===t.min?0:e/(t.max-t.min)*100}const kn={correct:(e,t)=>{if(!t.target)return e;if(typeof e=="string")if(z.test(e))e=parseFloat(e);else return e;const o=$d(e,t.target.x),n=$d(e,t.target.y);return`${o}% ${n}%`}},Kx={correct:(e,{treeScale:t,projectionDelta:o})=>{const n=e,a=Qt.parse(e);if(a.length>5)return n;const s=Qt.createTransformer(e),r=typeof a[0]!="number"?1:0,i=o.x.scale*t.x,l=o.y.scale*t.y;a[0+r]/=i,a[1+r]/=l;const u=H(i,l,.5);return typeof a[2+r]=="number"&&(a[2+r]/=u),typeof a[3+r]=="number"&&(a[3+r]/=u),s(a)}},_s={};function Qx(e){Object.assign(_s,e)}const{schedule:Vu}=Yf(queueMicrotask,!1);class Yx extends C.Component{componentDidMount(){const{visualElement:t,layoutGroup:o,switchLayoutGroup:n,layoutId:a}=this.props,{projection:s}=t;Qx(Xx),s&&(o.group&&o.group.add(s),n&&n.register&&a&&n.register(s),s.root.didUpdate(),s.addEventListener("animationComplete",()=>{this.safeToRemove()}),s.setOptions({...s.options,onExitComplete:()=>this.safeToRemove()})),ss.hasEverUpdated=!0}getSnapshotBeforeUpdate(t){const{layoutDependency:o,visualElement:n,drag:a,isPresent:s}=this.props,r=n.projection;return r&&(r.isPresent=s,a||t.layoutDependency!==o||o===void 0?r.willUpdate():this.safeToRemove(),t.isPresent!==s&&(s?r.promote():r.relegate()||O.postRender(()=>{const i=r.getStack();(!i||!i.members.length)&&this.safeToRemove()}))),null}componentDidUpdate(){const{projection:t}=this.props.visualElement;t&&(t.root.didUpdate(),Vu.postRender(()=>{!t.currentAnimation&&t.isLead()&&this.safeToRemove()}))}componentWillUnmount(){const{visualElement:t,layoutGroup:o,switchLayoutGroup:n}=this.props,{projection:a}=t;a&&(a.scheduleCheckAfterUnmount(),o&&o.group&&o.group.remove(a),n&&n.deregister&&n.deregister(a))}safeToRemove(){const{safeToRemove:t}=this.props;t&&t()}render(){return null}}function Zh(e){const[t,o]=Hx(),n=C.useContext(Ou);return c.jsx(Yx,{...e,layoutGroup:n,switchLayoutGroup:C.useContext(Xh),isPresent:t,safeToRemove:o})}const Xx={borderRadius:{...kn,applyTo:["borderTopLeftRadius","borderTopRightRadius","borderBottomLeftRadius","borderBottomRightRadius"]},borderTopLeftRadius:kn,borderTopRightRadius:kn,borderBottomLeftRadius:kn,borderBottomRightRadius:kn,boxShadow:Kx},Jh=["TopLeft","TopRight","BottomLeft","BottomRight"],Zx=Jh.length,Wd=e=>typeof e=="string"?parseFloat(e):e,Gd=e=>typeof e=="number"||z.test(e);function Jx(e,t,o,n,a,s){a?(e.opacity=H(0,o.opacity!==void 0?o.opacity:1,e2(n)),e.opacityExit=H(t.opacity!==void 0?t.opacity:1,0,t2(n))):s&&(e.opacity=H(t.opacity!==void 0?t.opacity:1,o.opacity!==void 0?o.opacity:1,n));for(let r=0;r<Zx;r++){const i=`border${Jh[r]}Radius`;let l=Hd(t,i),u=Hd(o,i);if(l===void 0&&u===void 0)continue;l||(l=0),u||(u=0),l===0||u===0||Gd(l)===Gd(u)?(e[i]=Math.max(H(Wd(l),Wd(u),n),0),(dt.test(u)||dt.test(l))&&(e[i]+="%")):e[i]=u}(t.rotate||o.rotate)&&(e.rotate=H(t.rotate||0,o.rotate||0,n))}function Hd(e,t){return e[t]!==void 0?e[t]:e.borderRadius}const e2=eg(0,.5,nh),t2=eg(.5,.95,pe);function eg(e,t,o){return n=>n<e?0:n>t?1:o(Yt(e,t,n))}function Kd(e,t){e.min=t.min,e.max=t.max}function _e(e,t){Kd(e.x,t.x),Kd(e.y,t.y)}function Qd(e,t){e.translate=t.translate,e.scale=t.scale,e.originPoint=t.originPoint,e.origin=t.origin}function Yd(e,t,o,n,a){return e-=t,e=Is(e,1/o,n),a!==void 0&&(e=Is(e,1/a,n)),e}function o2(e,t=0,o=1,n=.5,a,s=e,r=e){if(dt.test(t)&&(t=parseFloat(t),t=H(r.min,r.max,t/100)-r.min),typeof t!="number")return;let i=H(s.min,s.max,n);e===s&&(i-=t),e.min=Yd(e.min,t,o,i,a),e.max=Yd(e.max,t,o,i,a)}function Xd(e,t,[o,n,a],s,r){o2(e,t[o],t[n],t[a],t.scale,s,r)}const n2=["x","scaleX","originX"],a2=["y","scaleY","originY"];function Zd(e,t,o,n){Xd(e.x,t,n2,o?o.x:void 0,n?n.x:void 0),Xd(e.y,t,a2,o?o.y:void 0,n?n.y:void 0)}function Jd(e){return e.translate===0&&e.scale===1}function tg(e){return Jd(e.x)&&Jd(e.y)}function em(e,t){return e.min===t.min&&e.max===t.max}function s2(e,t){return em(e.x,t.x)&&em(e.y,t.y)}function tm(e,t){return Math.round(e.min)===Math.round(t.min)&&Math.round(e.max)===Math.round(t.max)}function og(e,t){return tm(e.x,t.x)&&tm(e.y,t.y)}function om(e){return De(e.x)/De(e.y)}function nm(e,t){return e.translate===t.translate&&e.scale===t.scale&&e.originPoint===t.originPoint}class r2{constructor(){this.members=[]}add(t){Nu(this.members,t),t.scheduleRender()}remove(t){if(cr(this.members,t),t===this.prevLead&&(this.prevLead=void 0),t===this.lead){const o=this.members[this.members.length-1];o&&this.promote(o)}}relegate(t){const o=this.members.findIndex(a=>t===a);if(o===0)return!1;let n;for(let a=o;a>=0;a--){const s=this.members[a];if(s.isPresent!==!1){n=s;break}}return n?(this.promote(n),!0):!1}promote(t,o){const n=this.lead;if(t!==n&&(this.prevLead=n,this.lead=t,t.show(),n)){n.instance&&n.scheduleRender(),t.scheduleRender(),t.resumeFrom=n,o&&(t.resumeFrom.preserveOpacity=!0),n.snapshot&&(t.snapshot=n.snapshot,t.snapshot.latestValues=n.animationValues||n.latestValues),t.root&&t.root.isUpdating&&(t.isLayoutDirty=!0);const{crossfade:a}=t.options;a===!1&&n.hide()}}exitAnimationComplete(){this.members.forEach(t=>{const{options:o,resumingFrom:n}=t;o.onExitComplete&&o.onExitComplete(),n&&n.options.onExitComplete&&n.options.onExitComplete()})}scheduleRender(){this.members.forEach(t=>{t.instance&&t.scheduleRender(!1)})}removeLeadSnapshot(){this.lead&&this.lead.snapshot&&(this.lead.snapshot=void 0)}}function i2(e,t,o){let n="";const a=e.x.translate/t.x,s=e.y.translate/t.y,r=(o==null?void 0:o.z)||0;if((a||s||r)&&(n=`translate3d(${a}px, ${s}px, ${r}px) `),(t.x!==1||t.y!==1)&&(n+=`scale(${1/t.x}, ${1/t.y}) `),o){const{transformPerspective:u,rotate:d,rotateX:p,rotateY:m,skewX:v,skewY:x}=o;u&&(n=`perspective(${u}px) ${n}`),d&&(n+=`rotate(${d}deg) `),p&&(n+=`rotateX(${p}deg) `),m&&(n+=`rotateY(${m}deg) `),v&&(n+=`skewX(${v}deg) `),x&&(n+=`skewY(${x}deg) `)}const i=e.x.scale*t.x,l=e.y.scale*t.y;return(i!==1||l!==1)&&(n+=`scale(${i}, ${l})`),n||"none"}const l2=(e,t)=>e.depth-t.depth;class u2{constructor(){this.children=[],this.isDirty=!1}add(t){Nu(this.children,t),this.isDirty=!0}remove(t){cr(this.children,t),this.isDirty=!0}forEach(t){this.isDirty&&this.children.sort(l2),this.isDirty=!1,this.children.forEach(t)}}function rs(e){const t=ae(e)?e.get():e;return ex(t)?t.toValue():t}function c2(e,t){const o=mt.now(),n=({timestamp:a})=>{const s=a-o;s>=t&&(tt(n),e(s-t))};return O.read(n,!0),()=>tt(n)}function ng(e){return e instanceof SVGElement&&e.tagName!=="svg"}function ag(e,t,o){const n=ae(e)?e:rt(e);return n.start(Mu("",n,t,o)),n.animation}const lo={type:"projectionFrame",totalNodes:0,resolvedTargetDeltas:0,recalculatedProjection:0},qn=typeof window<"u"&&window.MotionDebug!==void 0,Yr=["","X","Y","Z"],d2={visibility:"hidden"},am=1e3;let m2=0;function Xr(e,t,o,n){const{latestValues:a}=t;a[e]&&(o[e]=a[e],t.setStaticValue(e,0),n&&(n[e]=0))}function sg(e){if(e.hasCheckedOptimisedAppear=!0,e.root===e)return;const{visualElement:t}=e.options;if(!t)return;const o=Lh(t);if(window.MotionHasOptimisedAnimation(o,"transform")){const{layout:a,layoutId:s}=e.options;window.MotionCancelOptimisedAnimation(o,"transform",O,!(a||s))}const{parent:n}=e;n&&!n.hasCheckedOptimisedAppear&&sg(n)}function rg({attachResizeListener:e,defaultParent:t,measureScroll:o,checkIsScrollRoot:n,resetTransform:a}){return class{constructor(r={},i=t==null?void 0:t()){this.id=m2++,this.animationId=0,this.children=new Set,this.options={},this.isTreeAnimating=!1,this.isAnimationBlocked=!1,this.isLayoutDirty=!1,this.isProjectionDirty=!1,this.isSharedProjectionDirty=!1,this.isTransformDirty=!1,this.updateManuallyBlocked=!1,this.updateBlockedByResize=!1,this.isUpdating=!1,this.isSVG=!1,this.needsReset=!1,this.shouldResetTransform=!1,this.hasCheckedOptimisedAppear=!1,this.treeScale={x:1,y:1},this.eventHandlers=new Map,this.hasTreeAnimated=!1,this.updateScheduled=!1,this.scheduleUpdate=()=>this.update(),this.projectionUpdateScheduled=!1,this.checkUpdateFailed=()=>{this.isUpdating&&(this.isUpdating=!1,this.clearAllSnapshots())},this.updateProjection=()=>{this.projectionUpdateScheduled=!1,qn&&(lo.totalNodes=lo.resolvedTargetDeltas=lo.recalculatedProjection=0),this.nodes.forEach(h2),this.nodes.forEach(w2),this.nodes.forEach(b2),this.nodes.forEach(g2),qn&&window.MotionDebug.record(lo)},this.resolvedRelativeTargetAt=0,this.hasProjected=!1,this.isVisible=!0,this.animationProgress=0,this.sharedNodes=new Map,this.latestValues=r,this.root=i?i.root||i:this,this.path=i?[...i.path,i]:[],this.parent=i,this.depth=i?i.depth+1:0;for(let l=0;l<this.path.length;l++)this.path[l].shouldResetTransform=!0;this.root===this&&(this.nodes=new u2)}addEventListener(r,i){return this.eventHandlers.has(r)||this.eventHandlers.set(r,new Ru),this.eventHandlers.get(r).add(i)}notifyListeners(r,...i){const l=this.eventHandlers.get(r);l&&l.notify(...i)}hasListeners(r){return this.eventHandlers.has(r)}mount(r,i=this.root.hasTreeAnimated){if(this.instance)return;this.isSVG=ng(r),this.instance=r;const{layoutId:l,layout:u,visualElement:d}=this.options;if(d&&!d.current&&d.mount(r),this.root.nodes.add(this),this.parent&&this.parent.children.add(this),i&&(u||l)&&(this.isLayoutDirty=!0),e){let p;const m=()=>this.root.updateBlockedByResize=!1;e(r,()=>{this.root.updateBlockedByResize=!0,p&&p(),p=c2(m,250),ss.hasAnimatedSinceResize&&(ss.hasAnimatedSinceResize=!1,this.nodes.forEach(rm))})}l&&this.root.registerSharedNode(l,this),this.options.animate!==!1&&d&&(l||u)&&this.addEventListener("didUpdate",({delta:p,hasLayoutChanged:m,hasRelativeTargetChanged:v,layout:x})=>{if(this.isTreeAnimationBlocked()){this.target=void 0,this.relativeTarget=void 0;return}const y=this.options.transition||d.getDefaultTransition()||j2,{onLayoutAnimationStart:b,onLayoutAnimationComplete:h}=d.getProps(),f=!this.targetLayout||!og(this.targetLayout,x)||v,g=!m&&v;if(this.options.layoutRoot||this.resumeFrom&&this.resumeFrom.instance||g||m&&(f||!this.currentAnimation)){this.resumeFrom&&(this.resumingFrom=this.resumeFrom,this.resumingFrom.resumingFrom=void 0),this.setAnimationOrigin(p,g);const w={...gu(y,"layout"),onPlay:b,onComplete:h};(d.shouldReduceMotion||this.options.layoutRoot)&&(w.delay=0,w.type=!1),this.startAnimation(w)}else m||rm(this),this.isLead()&&this.options.onExitComplete&&this.options.onExitComplete();this.targetLayout=x})}unmount(){this.options.layoutId&&this.willUpdate(),this.root.nodes.remove(this);const r=this.getStack();r&&r.remove(this),this.parent&&this.parent.children.delete(this),this.instance=void 0,tt(this.updateProjection)}blockUpdate(){this.updateManuallyBlocked=!0}unblockUpdate(){this.updateManuallyBlocked=!1}isUpdateBlocked(){return this.updateManuallyBlocked||this.updateBlockedByResize}isTreeAnimationBlocked(){return this.isAnimationBlocked||this.parent&&this.parent.isTreeAnimationBlocked()||!1}startUpdate(){this.isUpdateBlocked()||(this.isUpdating=!0,this.nodes&&this.nodes.forEach(k2),this.animationId++)}getTransformTemplate(){const{visualElement:r}=this.options;return r&&r.getProps().transformTemplate}willUpdate(r=!0){if(this.root.hasTreeAnimated=!0,this.root.isUpdateBlocked()){this.options.onExitComplete&&this.options.onExitComplete();return}if(window.MotionCancelOptimisedAnimation&&!this.hasCheckedOptimisedAppear&&sg(this),!this.root.isUpdating&&this.root.startUpdate(),this.isLayoutDirty)return;this.isLayoutDirty=!0;for(let d=0;d<this.path.length;d++){const p=this.path[d];p.shouldResetTransform=!0,p.updateScroll("snapshot"),p.options.layoutRoot&&p.willUpdate(!1)}const{layoutId:i,layout:l}=this.options;if(i===void 0&&!l)return;const u=this.getTransformTemplate();this.prevTransformTemplateValue=u?u(this.latestValues,""):void 0,this.updateSnapshot(),r&&this.notifyListeners("willUpdate")}update(){if(this.updateScheduled=!1,this.isUpdateBlocked()){this.unblockUpdate(),this.clearAllSnapshots(),this.nodes.forEach(sm);return}this.isUpdating||this.nodes.forEach(y2),this.isUpdating=!1,this.nodes.forEach(x2),this.nodes.forEach(p2),this.nodes.forEach(f2),this.clearAllSnapshots();const i=mt.now();se.delta=Kt(0,1e3/60,i-se.timestamp),se.timestamp=i,se.isProcessing=!0,Br.update.process(se),Br.preRender.process(se),Br.render.process(se),se.isProcessing=!1}didUpdate(){this.updateScheduled||(this.updateScheduled=!0,Vu.read(this.scheduleUpdate))}clearAllSnapshots(){this.nodes.forEach(v2),this.sharedNodes.forEach(C2)}scheduleUpdateProjection(){this.projectionUpdateScheduled||(this.projectionUpdateScheduled=!0,O.preRender(this.updateProjection,!1,!0))}scheduleCheckAfterUnmount(){O.postRender(()=>{this.isLayoutDirty?this.root.didUpdate():this.root.checkUpdateFailed()})}updateSnapshot(){this.snapshot||!this.instance||(this.snapshot=this.measure())}updateLayout(){if(!this.instance||(this.updateScroll(),!(this.options.alwaysMeasureLayout&&this.isLead())&&!this.isLayoutDirty))return;if(this.resumeFrom&&!this.resumeFrom.instance)for(let l=0;l<this.path.length;l++)this.path[l].updateScroll();const r=this.layout;this.layout=this.measure(!1),this.layoutCorrected=Z(),this.isLayoutDirty=!1,this.projectionDelta=void 0,this.notifyListeners("measure",this.layout.layoutBox);const{visualElement:i}=this.options;i&&i.notify("LayoutMeasure",this.layout.layoutBox,r?r.layoutBox:void 0)}updateScroll(r="measure"){let i=!!(this.options.layoutScroll&&this.instance);if(this.scroll&&this.scroll.animationId===this.root.animationId&&this.scroll.phase===r&&(i=!1),i){const l=n(this.instance);this.scroll={animationId:this.root.animationId,phase:r,isRoot:l,offset:o(this.instance),wasRoot:this.scroll?this.scroll.isRoot:l}}}resetTransform(){if(!a)return;const r=this.isLayoutDirty||this.shouldResetTransform||this.options.alwaysMeasureLayout,i=this.projectionDelta&&!tg(this.projectionDelta),l=this.getTransformTemplate(),u=l?l(this.latestValues,""):void 0,d=u!==this.prevTransformTemplateValue;r&&(i||io(this.latestValues)||d)&&(a(this.instance,u),this.shouldResetTransform=!1,this.scheduleRender())}measure(r=!0){const i=this.measurePageBox();let l=this.removeElementScroll(i);return r&&(l=this.removeTransform(l)),E2(l),{animationId:this.root.animationId,measuredBox:i,layoutBox:l,latestValues:{},source:this.id}}measurePageBox(){var r;const{visualElement:i}=this.options;if(!i)return Z();const l=i.measureViewportBox();if(!(((r=this.scroll)===null||r===void 0?void 0:r.wasRoot)||this.path.some(A2))){const{scroll:d}=this.root;d&&(Fo(l.x,d.offset.x),Fo(l.y,d.offset.y))}return l}removeElementScroll(r){var i;const l=Z();if(_e(l,r),!((i=this.scroll)===null||i===void 0)&&i.wasRoot)return l;for(let u=0;u<this.path.length;u++){const d=this.path[u],{scroll:p,options:m}=d;d!==this.root&&p&&m.layoutScroll&&(p.wasRoot&&_e(l,r),Fo(l.x,p.offset.x),Fo(l.y,p.offset.y))}return l}applyTransform(r,i=!1){const l=Z();_e(l,r);for(let u=0;u<this.path.length;u++){const d=this.path[u];!i&&d.options.layoutScroll&&d.scroll&&d!==d.root&&Bo(l,{x:-d.scroll.offset.x,y:-d.scroll.offset.y}),io(d.latestValues)&&Bo(l,d.latestValues)}return io(this.latestValues)&&Bo(l,this.latestValues),l}removeTransform(r){const i=Z();_e(i,r);for(let l=0;l<this.path.length;l++){const u=this.path[l];if(!u.instance||!io(u.latestValues))continue;cl(u.latestValues)&&u.updateSnapshot();const d=Z(),p=u.measurePageBox();_e(d,p),Zd(i,u.latestValues,u.snapshot?u.snapshot.layoutBox:void 0,d)}return io(this.latestValues)&&Zd(i,this.latestValues),i}setTargetDelta(r){this.targetDelta=r,this.root.scheduleUpdateProjection(),this.isProjectionDirty=!0}setOptions(r){this.options={...this.options,...r,crossfade:r.crossfade!==void 0?r.crossfade:!0}}clearMeasurements(){this.scroll=void 0,this.layout=void 0,this.snapshot=void 0,this.prevTransformTemplateValue=void 0,this.targetDelta=void 0,this.target=void 0,this.isLayoutDirty=!1}forceRelativeParentToResolveTarget(){this.relativeParent&&this.relativeParent.resolvedRelativeTargetAt!==se.timestamp&&this.relativeParent.resolveTargetDelta(!0)}resolveTargetDelta(r=!1){var i;const l=this.getLead();this.isProjectionDirty||(this.isProjectionDirty=l.isProjectionDirty),this.isTransformDirty||(this.isTransformDirty=l.isTransformDirty),this.isSharedProjectionDirty||(this.isSharedProjectionDirty=l.isSharedProjectionDirty);const u=!!this.resumingFrom||this!==l;if(!(r||u&&this.isSharedProjectionDirty||this.isProjectionDirty||!((i=this.parent)===null||i===void 0)&&i.isProjectionDirty||this.attemptToResolveRelativeTarget||this.root.updateBlockedByResize))return;const{layout:p,layoutId:m}=this.options;if(!(!this.layout||!(p||m))){if(this.resolvedRelativeTargetAt=se.timestamp,!this.targetDelta&&!this.relativeTarget){const v=this.getClosestProjectingParent();v&&v.layout&&this.animationProgress!==1?(this.relativeParent=v,this.forceRelativeParentToResolveTarget(),this.relativeTarget=Z(),this.relativeTargetOrigin=Z(),Un(this.relativeTargetOrigin,this.layout.layoutBox,v.layout.layoutBox),_e(this.relativeTarget,this.relativeTargetOrigin)):this.relativeParent=this.relativeTarget=void 0}if(!(!this.relativeTarget&&!this.targetDelta)){if(this.target||(this.target=Z(),this.targetWithTransforms=Z()),this.relativeTarget&&this.relativeTargetOrigin&&this.relativeParent&&this.relativeParent.target?(this.forceRelativeParentToResolveTarget(),zx(this.target,this.relativeTarget,this.relativeParent.target)):this.targetDelta?(this.resumingFrom?this.target=this.applyTransform(this.layout.layoutBox):_e(this.target,this.layout.layoutBox),Kh(this.target,this.targetDelta)):_e(this.target,this.layout.layoutBox),this.attemptToResolveRelativeTarget){this.attemptToResolveRelativeTarget=!1;const v=this.getClosestProjectingParent();v&&!!v.resumingFrom==!!this.resumingFrom&&!v.options.layoutScroll&&v.target&&this.animationProgress!==1?(this.relativeParent=v,this.forceRelativeParentToResolveTarget(),this.relativeTarget=Z(),this.relativeTargetOrigin=Z(),Un(this.relativeTargetOrigin,this.target,v.target),_e(this.relativeTarget,this.relativeTargetOrigin)):this.relativeParent=this.relativeTarget=void 0}qn&&lo.resolvedTargetDeltas++}}}getClosestProjectingParent(){if(!(!this.parent||cl(this.parent.latestValues)||Hh(this.parent.latestValues)))return this.parent.isProjecting()?this.parent:this.parent.getClosestProjectingParent()}isProjecting(){return!!((this.relativeTarget||this.targetDelta||this.options.layoutRoot)&&this.layout)}calcProjection(){var r;const i=this.getLead(),l=!!this.resumingFrom||this!==i;let u=!0;if((this.isProjectionDirty||!((r=this.parent)===null||r===void 0)&&r.isProjectionDirty)&&(u=!1),l&&(this.isSharedProjectionDirty||this.isTransformDirty)&&(u=!1),this.resolvedRelativeTargetAt===se.timestamp&&(u=!1),u)return;const{layout:d,layoutId:p}=this.options;if(this.isTreeAnimating=!!(this.parent&&this.parent.isTreeAnimating||this.currentAnimation||this.pendingAnimation),this.isTreeAnimating||(this.targetDelta=this.relativeTarget=void 0),!this.layout||!(d||p))return;_e(this.layoutCorrected,this.layout.layoutBox);const m=this.treeScale.x,v=this.treeScale.y;_x(this.layoutCorrected,this.treeScale,this.path,l),i.layout&&!i.target&&(this.treeScale.x!==1||this.treeScale.y!==1)&&(i.target=i.layout.layoutBox,i.targetWithTransforms=Z());const{target:x}=i;if(!x){this.prevProjectionDelta&&(this.createProjectionDeltas(),this.scheduleRender());return}!this.projectionDelta||!this.prevProjectionDelta?this.createProjectionDeltas():(Qd(this.prevProjectionDelta.x,this.projectionDelta.x),Qd(this.prevProjectionDelta.y,this.projectionDelta.y)),Bn(this.projectionDelta,this.layoutCorrected,x,this.latestValues),(this.treeScale.x!==m||this.treeScale.y!==v||!nm(this.projectionDelta.x,this.prevProjectionDelta.x)||!nm(this.projectionDelta.y,this.prevProjectionDelta.y))&&(this.hasProjected=!0,this.scheduleRender(),this.notifyListeners("projectionUpdate",x)),qn&&lo.recalculatedProjection++}hide(){this.isVisible=!1}show(){this.isVisible=!0}scheduleRender(r=!0){var i;if((i=this.options.visualElement)===null||i===void 0||i.scheduleRender(),r){const l=this.getStack();l&&l.scheduleRender()}this.resumingFrom&&!this.resumingFrom.instance&&(this.resumingFrom=void 0)}createProjectionDeltas(){this.prevProjectionDelta=_o(),this.projectionDelta=_o(),this.projectionDeltaWithTransform=_o()}setAnimationOrigin(r,i=!1){const l=this.snapshot,u=l?l.latestValues:{},d={...this.latestValues},p=_o();(!this.relativeParent||!this.relativeParent.options.layoutRoot)&&(this.relativeTarget=this.relativeTargetOrigin=void 0),this.attemptToResolveRelativeTarget=!i;const m=Z(),v=l?l.source:void 0,x=this.layout?this.layout.source:void 0,y=v!==x,b=this.getStack(),h=!b||b.members.length<=1,f=!!(y&&!h&&this.options.crossfade===!0&&!this.path.some(P2));this.animationProgress=0;let g;this.mixTargetDelta=w=>{const k=w/1e3;im(p.x,r.x,k),im(p.y,r.y,k),this.setTargetDelta(p),this.relativeTarget&&this.relativeTargetOrigin&&this.layout&&this.relativeParent&&this.relativeParent.layout&&(Un(m,this.layout.layoutBox,this.relativeParent.layout.layoutBox),S2(this.relativeTarget,this.relativeTargetOrigin,m,k),g&&s2(this.relativeTarget,g)&&(this.isProjectionDirty=!1),g||(g=Z()),_e(g,this.relativeTarget)),y&&(this.animationValues=d,Jx(d,u,this.latestValues,k,f,h)),this.root.scheduleUpdateProjection(),this.scheduleRender(),this.animationProgress=k},this.mixTargetDelta(this.options.layoutRoot?1e3:0)}startAnimation(r){this.notifyListeners("animationStart"),this.currentAnimation&&this.currentAnimation.stop(),this.resumingFrom&&this.resumingFrom.currentAnimation&&this.resumingFrom.currentAnimation.stop(),this.pendingAnimation&&(tt(this.pendingAnimation),this.pendingAnimation=void 0),this.pendingAnimation=O.update(()=>{ss.hasAnimatedSinceResize=!0,this.currentAnimation=ag(0,am,{...r,onUpdate:i=>{this.mixTargetDelta(i),r.onUpdate&&r.onUpdate(i)},onComplete:()=>{r.onComplete&&r.onComplete(),this.completeAnimation()}}),this.resumingFrom&&(this.resumingFrom.currentAnimation=this.currentAnimation),this.pendingAnimation=void 0})}completeAnimation(){this.resumingFrom&&(this.resumingFrom.currentAnimation=void 0,this.resumingFrom.preserveOpacity=void 0);const r=this.getStack();r&&r.exitAnimationComplete(),this.resumingFrom=this.currentAnimation=this.animationValues=void 0,this.notifyListeners("animationComplete")}finishAnimation(){this.currentAnimation&&(this.mixTargetDelta&&this.mixTargetDelta(am),this.currentAnimation.stop()),this.completeAnimation()}applyTransformsToTarget(){const r=this.getLead();let{targetWithTransforms:i,target:l,layout:u,latestValues:d}=r;if(!(!i||!l||!u)){if(this!==r&&this.layout&&u&&ig(this.options.animationType,this.layout.layoutBox,u.layoutBox)){l=this.target||Z();const p=De(this.layout.layoutBox.x);l.x.min=r.target.x.min,l.x.max=l.x.min+p;const m=De(this.layout.layoutBox.y);l.y.min=r.target.y.min,l.y.max=l.y.min+m}_e(i,l),Bo(i,d),Bn(this.projectionDeltaWithTransform,this.layoutCorrected,i,d)}}registerSharedNode(r,i){this.sharedNodes.has(r)||this.sharedNodes.set(r,new r2),this.sharedNodes.get(r).add(i);const u=i.options.initialPromotionConfig;i.promote({transition:u?u.transition:void 0,preserveFollowOpacity:u&&u.shouldPreserveFollowOpacity?u.shouldPreserveFollowOpacity(i):void 0})}isLead(){const r=this.getStack();return r?r.lead===this:!0}getLead(){var r;const{layoutId:i}=this.options;return i?((r=this.getStack())===null||r===void 0?void 0:r.lead)||this:this}getPrevLead(){var r;const{layoutId:i}=this.options;return i?(r=this.getStack())===null||r===void 0?void 0:r.prevLead:void 0}getStack(){const{layoutId:r}=this.options;if(r)return this.root.sharedNodes.get(r)}promote({needsReset:r,transition:i,preserveFollowOpacity:l}={}){const u=this.getStack();u&&u.promote(this,l),r&&(this.projectionDelta=void 0,this.needsReset=!0),i&&this.setOptions({transition:i})}relegate(){const r=this.getStack();return r?r.relegate(this):!1}resetSkewAndRotation(){const{visualElement:r}=this.options;if(!r)return;let i=!1;const{latestValues:l}=r;if((l.z||l.rotate||l.rotateX||l.rotateY||l.rotateZ||l.skewX||l.skewY)&&(i=!0),!i)return;const u={};l.z&&Xr("z",r,u,this.animationValues);for(let d=0;d<Yr.length;d++)Xr(`rotate${Yr[d]}`,r,u,this.animationValues),Xr(`skew${Yr[d]}`,r,u,this.animationValues);r.render();for(const d in u)r.setStaticValue(d,u[d]),this.animationValues&&(this.animationValues[d]=u[d]);r.scheduleRender()}getProjectionStyles(r){var i,l;if(!this.instance||this.isSVG)return;if(!this.isVisible)return d2;const u={visibility:""},d=this.getTransformTemplate();if(this.needsReset)return this.needsReset=!1,u.opacity="",u.pointerEvents=rs(r==null?void 0:r.pointerEvents)||"",u.transform=d?d(this.latestValues,""):"none",u;const p=this.getLead();if(!this.projectionDelta||!this.layout||!p.target){const y={};return this.options.layoutId&&(y.opacity=this.latestValues.opacity!==void 0?this.latestValues.opacity:1,y.pointerEvents=rs(r==null?void 0:r.pointerEvents)||""),this.hasProjected&&!io(this.latestValues)&&(y.transform=d?d({},""):"none",this.hasProjected=!1),y}const m=p.animationValues||p.latestValues;this.applyTransformsToTarget(),u.transform=i2(this.projectionDeltaWithTransform,this.treeScale,m),d&&(u.transform=d(m,u.transform));const{x:v,y:x}=this.projectionDelta;u.transformOrigin=`${v.origin*100}% ${x.origin*100}% 0`,p.animationValues?u.opacity=p===this?(l=(i=m.opacity)!==null&&i!==void 0?i:this.latestValues.opacity)!==null&&l!==void 0?l:1:this.preserveOpacity?this.latestValues.opacity:m.opacityExit:u.opacity=p===this?m.opacity!==void 0?m.opacity:"":m.opacityExit!==void 0?m.opacityExit:0;for(const y in _s){if(m[y]===void 0)continue;const{correct:b,applyTo:h}=_s[y],f=u.transform==="none"?m[y]:b(m[y],p);if(h){const g=h.length;for(let w=0;w<g;w++)u[h[w]]=f}else u[y]=f}return this.options.layoutId&&(u.pointerEvents=p===this?rs(r==null?void 0:r.pointerEvents)||"":"none"),u}clearSnapshot(){this.resumeFrom=this.snapshot=void 0}resetTree(){this.root.nodes.forEach(r=>{var i;return(i=r.currentAnimation)===null||i===void 0?void 0:i.stop()}),this.root.nodes.forEach(sm),this.root.sharedNodes.clear()}}}function p2(e){e.updateLayout()}function f2(e){var t;const o=((t=e.resumeFrom)===null||t===void 0?void 0:t.snapshot)||e.snapshot;if(e.isLead()&&e.layout&&o&&e.hasListeners("didUpdate")){const{layoutBox:n,measuredBox:a}=e.layout,{animationType:s}=e.options,r=o.source!==e.layout.source;s==="size"?Fe(p=>{const m=r?o.measuredBox[p]:o.layoutBox[p],v=De(m);m.min=n[p].min,m.max=m.min+v}):ig(s,o.layoutBox,n)&&Fe(p=>{const m=r?o.measuredBox[p]:o.layoutBox[p],v=De(n[p]);m.max=m.min+v,e.relativeTarget&&!e.currentAnimation&&(e.isProjectionDirty=!0,e.relativeTarget[p].max=e.relativeTarget[p].min+v)});const i=_o();Bn(i,n,o.layoutBox);const l=_o();r?Bn(l,e.applyTransform(a,!0),o.measuredBox):Bn(l,n,o.layoutBox);const u=!tg(i);let d=!1;if(!e.resumeFrom){const p=e.getClosestProjectingParent();if(p&&!p.resumeFrom){const{snapshot:m,layout:v}=p;if(m&&v){const x=Z();Un(x,o.layoutBox,m.layoutBox);const y=Z();Un(y,n,v.layoutBox),og(x,y)||(d=!0),p.options.layoutRoot&&(e.relativeTarget=y,e.relativeTargetOrigin=x,e.relativeParent=p)}}}e.notifyListeners("didUpdate",{layout:n,snapshot:o,delta:l,layoutDelta:i,hasLayoutChanged:u,hasRelativeTargetChanged:d})}else if(e.isLead()){const{onExitComplete:n}=e.options;n&&n()}e.options.transition=void 0}function h2(e){qn&&lo.totalNodes++,e.parent&&(e.isProjecting()||(e.isProjectionDirty=e.parent.isProjectionDirty),e.isSharedProjectionDirty||(e.isSharedProjectionDirty=!!(e.isProjectionDirty||e.parent.isProjectionDirty||e.parent.isSharedProjectionDirty)),e.isTransformDirty||(e.isTransformDirty=e.parent.isTransformDirty))}function g2(e){e.isProjectionDirty=e.isSharedProjectionDirty=e.isTransformDirty=!1}function v2(e){e.clearSnapshot()}function sm(e){e.clearMeasurements()}function y2(e){e.isLayoutDirty=!1}function x2(e){const{visualElement:t}=e.options;t&&t.getProps().onBeforeLayoutMeasure&&t.notify("BeforeLayoutMeasure"),e.resetTransform()}function rm(e){e.finishAnimation(),e.targetDelta=e.relativeTarget=e.target=void 0,e.isProjectionDirty=!0}function w2(e){e.resolveTargetDelta()}function b2(e){e.calcProjection()}function k2(e){e.resetSkewAndRotation()}function C2(e){e.removeLeadSnapshot()}function im(e,t,o){e.translate=H(t.translate,0,o),e.scale=H(t.scale,1,o),e.origin=t.origin,e.originPoint=t.originPoint}function lm(e,t,o,n){e.min=H(t.min,o.min,n),e.max=H(t.max,o.max,n)}function S2(e,t,o,n){lm(e.x,t.x,o.x,n),lm(e.y,t.y,o.y,n)}function P2(e){return e.animationValues&&e.animationValues.opacityExit!==void 0}const j2={duration:.45,ease:[.4,0,.1,1]},um=e=>typeof navigator<"u"&&navigator.userAgent&&navigator.userAgent.toLowerCase().includes(e),cm=um("applewebkit/")&&!um("chrome/")?Math.round:pe;function dm(e){e.min=cm(e.min),e.max=cm(e.max)}function E2(e){dm(e.x),dm(e.y)}function ig(e,t,o){return e==="position"||e==="preserve-aspect"&&!Tx(om(t),om(o),.2)}function A2(e){var t;return e!==e.root&&((t=e.scroll)===null||t===void 0?void 0:t.wasRoot)}const q2=rg({attachResizeListener:(e,t)=>yt(e,"resize",t),measureScroll:()=>({x:document.documentElement.scrollLeft||document.body.scrollLeft,y:document.documentElement.scrollTop||document.body.scrollTop}),checkIsScrollRoot:()=>!0}),Zr={current:void 0},lg=rg({measureScroll:e=>({x:e.scrollLeft,y:e.scrollTop}),defaultParent:()=>{if(!Zr.current){const e=new q2({});e.mount(window),e.setOptions({layoutScroll:!0}),Zr.current=e}return Zr.current},resetTransform:(e,t)=>{e.style.transform=t!==void 0?t:"none"},checkIsScrollRoot:e=>window.getComputedStyle(e).position==="fixed"}),T2={pan:{Feature:Gx},drag:{Feature:Wx,ProjectionNode:lg,MeasureLayout:Zh}};function mm(e,t){const o=t?"pointerenter":"pointerleave",n=t?"onHoverStart":"onHoverEnd",a=(s,r)=>{if(s.pointerType==="touch"||Uh())return;const i=e.getProps();e.animationState&&i.whileHover&&e.animationState.setActive("whileHover",t);const l=i[n];l&&O.postRender(()=>l(s,r))};return bt(e.current,o,a,{passive:!e.getProps()[n]})}class z2 extends eo{mount(){this.unmount=wt(mm(this.node,!0),mm(this.node,!1))}unmount(){}}class M2 extends eo{constructor(){super(...arguments),this.isActive=!1}onFocus(){let t=!1;try{t=this.node.current.matches(":focus-visible")}catch{t=!0}!t||!this.node.animationState||(this.node.animationState.setActive("whileFocus",!0),this.isActive=!0)}onBlur(){!this.isActive||!this.node.animationState||(this.node.animationState.setActive("whileFocus",!1),this.isActive=!1)}mount(){this.unmount=wt(yt(this.node.current,"focus",()=>this.onFocus()),yt(this.node.current,"blur",()=>this.onBlur()))}unmount(){}}const ug=(e,t)=>t?e===t?!0:ug(e,t.parentElement):!1;function Jr(e,t){if(!t)return;const o=new PointerEvent("pointer"+e);t(o,dr(o))}class N2 extends eo{constructor(){super(...arguments),this.removeStartListeners=pe,this.removeEndListeners=pe,this.removeAccessibleListeners=pe,this.startPointerPress=(t,o)=>{if(this.isPressing)return;this.removeEndListeners();const n=this.node.getProps(),s=bt(window,"pointerup",(i,l)=>{if(!this.checkPressEnd())return;const{onTap:u,onTapCancel:d,globalTapTarget:p}=this.node.getProps(),m=!p&&!ug(this.node.current,i.target)?d:u;m&&O.update(()=>m(i,l))},{passive:!(n.onTap||n.onPointerUp)}),r=bt(window,"pointercancel",(i,l)=>this.cancelPress(i,l),{passive:!(n.onTapCancel||n.onPointerCancel)});this.removeEndListeners=wt(s,r),this.startPress(t,o)},this.startAccessiblePress=()=>{const t=s=>{if(s.key!=="Enter"||this.isPressing)return;const r=i=>{i.key!=="Enter"||!this.checkPressEnd()||Jr("up",(l,u)=>{const{onTap:d}=this.node.getProps();d&&O.postRender(()=>d(l,u))})};this.removeEndListeners(),this.removeEndListeners=yt(this.node.current,"keyup",r),Jr("down",(i,l)=>{this.startPress(i,l)})},o=yt(this.node.current,"keydown",t),n=()=>{this.isPressing&&Jr("cancel",(s,r)=>this.cancelPress(s,r))},a=yt(this.node.current,"blur",n);this.removeAccessibleListeners=wt(o,a)}}startPress(t,o){this.isPressing=!0;const{onTapStart:n,whileTap:a}=this.node.getProps();a&&this.node.animationState&&this.node.animationState.setActive("whileTap",!0),n&&O.postRender(()=>n(t,o))}checkPressEnd(){return this.removeEndListeners(),this.isPressing=!1,this.node.getProps().whileTap&&this.node.animationState&&this.node.animationState.setActive("whileTap",!1),!Uh()}cancelPress(t,o){if(!this.checkPressEnd())return;const{onTapCancel:n}=this.node.getProps();n&&O.postRender(()=>n(t,o))}mount(){const t=this.node.getProps(),o=bt(t.globalTapTarget?window:this.node.current,"pointerdown",this.startPointerPress,{passive:!(t.onTapStart||t.onPointerStart)}),n=yt(this.node.current,"focus",this.startAccessiblePress);this.removeStartListeners=wt(o,n)}unmount(){this.removeStartListeners(),this.removeEndListeners(),this.removeAccessibleListeners()}}const ml=new WeakMap,ei=new WeakMap,R2=e=>{const t=ml.get(e.target);t&&t(e)},D2=e=>{e.forEach(R2)};function L2({root:e,...t}){const o=e||document;ei.has(o)||ei.set(o,{});const n=ei.get(o),a=JSON.stringify(t);return n[a]||(n[a]=new IntersectionObserver(D2,{root:e,...t})),n[a]}function O2(e,t,o){const n=L2(t);return ml.set(e,o),n.observe(e),()=>{ml.delete(e),n.unobserve(e)}}const V2={some:0,all:1};class I2 extends eo{constructor(){super(...arguments),this.hasEnteredView=!1,this.isInView=!1}startObserver(){this.unmount();const{viewport:t={}}=this.node.getProps(),{root:o,margin:n,amount:a="some",once:s}=t,r={root:o?o.current:void 0,rootMargin:n,threshold:typeof a=="number"?a:V2[a]},i=l=>{const{isIntersecting:u}=l;if(this.isInView===u||(this.isInView=u,s&&!u&&this.hasEnteredView))return;u&&(this.hasEnteredView=!0),this.node.animationState&&this.node.animationState.setActive("whileInView",u);const{onViewportEnter:d,onViewportLeave:p}=this.node.getProps(),m=u?d:p;m&&m(l)};return O2(this.node.current,r,i)}mount(){this.startObserver()}update(){if(typeof IntersectionObserver>"u")return;const{props:t,prevProps:o}=this.node;["amount","margin","root"].some(_2(t,o))&&this.startObserver()}unmount(){}}function _2({viewport:e={}},{viewport:t={}}={}){return o=>e[o]!==t[o]}const F2={inView:{Feature:I2},tap:{Feature:N2},focus:{Feature:M2},hover:{Feature:z2}},B2={layout:{ProjectionNode:lg,MeasureLayout:Zh}},wa=C.createContext({transformPagePoint:e=>e,isStatic:!1,reducedMotion:"never"}),pr=C.createContext({}),Iu=typeof window<"u",ba=Iu?C.useLayoutEffect:C.useEffect,cg=C.createContext({strict:!1});function U2(e,t,o,n,a){var s,r;const{visualElement:i}=C.useContext(pr),l=C.useContext(cg),u=C.useContext(mr),d=C.useContext(wa).reducedMotion,p=C.useRef();n=n||l.renderer,!p.current&&n&&(p.current=n(e,{visualState:t,parent:i,props:o,presenceContext:u,blockInitialAnimation:u?u.initial===!1:!1,reducedMotionConfig:d}));const m=p.current,v=C.useContext(Xh);m&&!m.projection&&a&&(m.type==="html"||m.type==="svg")&&$2(p.current,o,a,v);const x=C.useRef(!1);C.useInsertionEffect(()=>{m&&x.current&&m.update(o,u)});const y=o[Dh],b=C.useRef(!!y&&!(!((s=window.MotionHandoffIsComplete)===null||s===void 0)&&s.call(window,y))&&((r=window.MotionHasOptimisedAnimation)===null||r===void 0?void 0:r.call(window,y)));return ba(()=>{m&&(x.current=!0,window.MotionIsMounted=!0,m.updateFeatures(),Vu.render(m.render),b.current&&m.animationState&&m.animationState.animateChanges())}),C.useEffect(()=>{m&&(!b.current&&m.animationState&&m.animationState.animateChanges(),b.current&&(queueMicrotask(()=>{var h;(h=window.MotionHandoffMarkAsComplete)===null||h===void 0||h.call(window,y)}),b.current=!1))}),m}function $2(e,t,o,n){const{layoutId:a,layout:s,drag:r,dragConstraints:i,layoutScroll:l,layoutRoot:u}=t;e.projection=new o(e.latestValues,t["data-framer-portal-id"]?void 0:dg(e.parent)),e.projection.setOptions({layoutId:a,layout:s,alwaysMeasureLayout:!!r||i&&Io(i),visualElement:e,animationType:typeof s=="string"?s:"both",initialPromotionConfig:n,layoutScroll:l,layoutRoot:u})}function dg(e){if(e)return e.options.allowProjection!==!1?e.projection:dg(e.parent)}function W2(e,t,o){return C.useCallback(n=>{n&&e.mount&&e.mount(n),t&&(n?t.mount(n):t.unmount()),o&&(typeof o=="function"?o(n):Io(o)&&(o.current=n))},[t])}function fr(e){return sr(e.animate)||hu.some(t=>la(e[t]))}function mg(e){return!!(fr(e)||e.variants)}function G2(e,t){if(fr(e)){const{initial:o,animate:n}=e;return{initial:o===!1||la(o)?o:void 0,animate:la(n)?n:void 0}}return e.inherit!==!1?t:{}}function H2(e){const{initial:t,animate:o}=G2(e,C.useContext(pr));return C.useMemo(()=>({initial:t,animate:o}),[pm(t),pm(o)])}function pm(e){return Array.isArray(e)?e.join(" "):e}const fm={animation:["animate","variants","whileHover","whileTap","exit","whileInView","whileFocus","whileDrag"],exit:["exit"],drag:["drag","dragControls"],focus:["whileFocus"],hover:["whileHover","onHoverStart","onHoverEnd"],tap:["whileTap","onTap","onTapStart","onTapCancel"],pan:["onPan","onPanStart","onPanSessionStart","onPanEnd"],inView:["whileInView","onViewportEnter","onViewportLeave"],layout:["layout","layoutId"]},an={};for(const e in fm)an[e]={isEnabled:t=>fm[e].some(o=>!!t[o])};function K2(e){for(const t in e)an[t]={...an[t],...e[t]}}const Q2=Symbol.for("motionComponentSymbol");function Y2({preloadedFeatures:e,createVisualElement:t,useRender:o,useVisualState:n,Component:a}){e&&K2(e);function s(i,l){let u;const d={...C.useContext(wa),...i,layoutId:X2(i)},{isStatic:p}=d,m=H2(i),v=n(i,p);if(!p&&Iu){Z2();const x=J2(d);u=x.MeasureLayout,m.visualElement=U2(a,v,d,t,x.ProjectionNode)}return c.jsxs(pr.Provider,{value:m,children:[u&&m.visualElement?c.jsx(u,{visualElement:m.visualElement,...d}):null,o(a,i,W2(v,m.visualElement,l),v,p,m.visualElement)]})}const r=C.forwardRef(s);return r[Q2]=a,r}function X2({layoutId:e}){const t=C.useContext(Ou).id;return t&&e!==void 0?t+"-"+e:e}function Z2(e,t){C.useContext(cg).strict}function J2(e){const{drag:t,layout:o}=an;if(!t&&!o)return{};const n={...t,...o};return{MeasureLayout:t!=null&&t.isEnabled(e)||o!=null&&o.isEnabled(e)?n.MeasureLayout:void 0,ProjectionNode:n.ProjectionNode}}const ew=["animate","circle","defs","desc","ellipse","g","image","line","filter","marker","mask","metadata","path","pattern","polygon","polyline","rect","stop","switch","symbol","svg","text","tspan","use","view"];function _u(e){return typeof e!="string"||e.includes("-")?!1:!!(ew.indexOf(e)>-1||/[A-Z]/u.test(e))}function pg(e,{style:t,vars:o},n,a){Object.assign(e.style,t,a&&a.getProjectionStyles(n));for(const s in o)e.style.setProperty(s,o[s])}const fg=new Set(["baseFrequency","diffuseConstant","kernelMatrix","kernelUnitLength","keySplines","keyTimes","limitingConeAngle","markerHeight","markerWidth","numOctaves","targetX","targetY","surfaceScale","specularConstant","specularExponent","stdDeviation","tableValues","viewBox","gradientTransform","pathLength","startOffset","textLength","lengthAdjust"]);function hg(e,t,o,n){pg(e,t,void 0,n);for(const a in t.attrs)e.setAttribute(fg.has(a)?a:Du(a),t.attrs[a])}function gg(e,{layout:t,layoutId:o}){return So.has(e)||e.startsWith("origin")||(t||o!==void 0)&&(!!_s[e]||e==="opacity")}function Fu(e,t,o){var n;const{style:a}=e,s={};for(const r in a)(ae(a[r])||t.style&&ae(t.style[r])||gg(r,e)||((n=o==null?void 0:o.getValue(r))===null||n===void 0?void 0:n.liveStyle)!==void 0)&&(s[r]=a[r]);return s}function vg(e,t,o){const n=Fu(e,t,o);for(const a in e)if(ae(e[a])||ae(t[a])){const s=va.indexOf(a)!==-1?"attr"+a.charAt(0).toUpperCase()+a.substring(1):a;n[s]=e[a]}return n}function mn(e){const t=C.useRef(null);return t.current===null&&(t.current=e()),t.current}function tw({scrapeMotionValuesFromProps:e,createRenderState:t,onMount:o},n,a,s){const r={latestValues:ow(n,a,s,e),renderState:t()};return o&&(r.mount=i=>o(n,i,r)),r}const yg=e=>(t,o)=>{const n=C.useContext(pr),a=C.useContext(mr),s=()=>tw(e,t,n,a);return o?s():mn(s)};function ow(e,t,o,n){const a={},s=n(e,{});for(const m in s)a[m]=rs(s[m]);let{initial:r,animate:i}=e;const l=fr(e),u=mg(e);t&&u&&!l&&e.inherit!==!1&&(r===void 0&&(r=t.initial),i===void 0&&(i=t.animate));let d=o?o.initial===!1:!1;d=d||r===!1;const p=d?i:r;if(p&&typeof p!="boolean"&&!sr(p)){const m=Array.isArray(p)?p:[p];for(let v=0;v<m.length;v++){const x=pu(e,m[v]);if(x){const{transitionEnd:y,transition:b,...h}=x;for(const f in h){let g=h[f];if(Array.isArray(g)){const w=d?g.length-1:0;g=g[w]}g!==null&&(a[f]=g)}for(const f in y)a[f]=y[f]}}}return a}const Bu=()=>({style:{},transform:{},transformOrigin:{},vars:{}}),xg=()=>({...Bu(),attrs:{}}),wg=(e,t)=>t&&typeof e=="number"?t.transform(e):e,nw={x:"translateX",y:"translateY",z:"translateZ",transformPerspective:"perspective"},aw=va.length;function sw(e,t,o){let n="",a=!0;for(let s=0;s<aw;s++){const r=va[s],i=e[r];if(i===void 0)continue;let l=!0;if(typeof i=="number"?l=i===(r.startsWith("scale")?1:0):l=parseFloat(i)===0,!l||o){const u=wg(i,Cu[r]);if(!l){a=!1;const d=nw[r]||r;n+=`${d}(${u}) `}o&&(t[r]=u)}}return n=n.trim(),o?n=o(t,a?"":n):a&&(n="none"),n}function Uu(e,t,o){const{style:n,vars:a,transformOrigin:s}=e;let r=!1,i=!1;for(const l in t){const u=t[l];if(So.has(l)){r=!0;continue}else if(uh(l)){a[l]=u;continue}else{const d=wg(u,Cu[l]);l.startsWith("origin")?(i=!0,s[l]=d):n[l]=d}}if(t.transform||(r||o?n.transform=sw(t,e.transform,o):n.transform&&(n.transform="none")),i){const{originX:l="50%",originY:u="50%",originZ:d=0}=s;n.transformOrigin=`${l} ${u} ${d}`}}function hm(e,t,o){return typeof e=="string"?e:z.transform(t+o*e)}function rw(e,t,o){const n=hm(t,e.x,e.width),a=hm(o,e.y,e.height);return`${n} ${a}`}const iw={offset:"stroke-dashoffset",array:"stroke-dasharray"},lw={offset:"strokeDashoffset",array:"strokeDasharray"};function uw(e,t,o=1,n=0,a=!0){e.pathLength=1;const s=a?iw:lw;e[s.offset]=z.transform(-n);const r=z.transform(t),i=z.transform(o);e[s.array]=`${r} ${i}`}function $u(e,{attrX:t,attrY:o,attrScale:n,originX:a,originY:s,pathLength:r,pathSpacing:i=1,pathOffset:l=0,...u},d,p){if(Uu(e,u,p),d){e.style.viewBox&&(e.attrs.viewBox=e.style.viewBox);return}e.attrs=e.style,e.style={};const{attrs:m,style:v,dimensions:x}=e;m.transform&&(x&&(v.transform=m.transform),delete m.transform),x&&(a!==void 0||s!==void 0||v.transform)&&(v.transformOrigin=rw(x,a!==void 0?a:.5,s!==void 0?s:.5)),t!==void 0&&(m.x=t),o!==void 0&&(m.y=o),n!==void 0&&(m.scale=n),r!==void 0&&uw(m,r,i,l,!1)}const Wu=e=>typeof e=="string"&&e.toLowerCase()==="svg",cw={useVisualState:yg({scrapeMotionValuesFromProps:vg,createRenderState:xg,onMount:(e,t,{renderState:o,latestValues:n})=>{O.read(()=>{try{o.dimensions=typeof t.getBBox=="function"?t.getBBox():t.getBoundingClientRect()}catch{o.dimensions={x:0,y:0,width:0,height:0}}}),O.render(()=>{$u(o,n,Wu(t.tagName),e.transformTemplate),hg(t,o)})}})},dw={useVisualState:yg({scrapeMotionValuesFromProps:Fu,createRenderState:Bu})};function bg(e,t,o){for(const n in t)!ae(t[n])&&!gg(n,o)&&(e[n]=t[n])}function mw({transformTemplate:e},t){return C.useMemo(()=>{const o=Bu();return Uu(o,t,e),Object.assign({},o.vars,o.style)},[t])}function pw(e,t){const o=e.style||{},n={};return bg(n,o,e),Object.assign(n,mw(e,t)),n}function fw(e,t){const o={},n=pw(e,t);return e.drag&&e.dragListener!==!1&&(o.draggable=!1,n.userSelect=n.WebkitUserSelect=n.WebkitTouchCallout="none",n.touchAction=e.drag===!0?"none":`pan-${e.drag==="x"?"y":"x"}`),e.tabIndex===void 0&&(e.onTap||e.onTapStart||e.whileTap)&&(o.tabIndex=0),o.style=n,o}const hw=new Set(["animate","exit","variants","initial","style","values","variants","transition","transformTemplate","custom","inherit","onBeforeLayoutMeasure","onAnimationStart","onAnimationComplete","onUpdate","onDragStart","onDrag","onDragEnd","onMeasureDragConstraints","onDirectionLock","onDragTransitionEnd","_dragX","_dragY","onHoverStart","onHoverEnd","onViewportEnter","onViewportLeave","globalTapTarget","ignoreStrict","viewport"]);function Fs(e){return e.startsWith("while")||e.startsWith("drag")&&e!=="draggable"||e.startsWith("layout")||e.startsWith("onTap")||e.startsWith("onPan")||e.startsWith("onLayout")||hw.has(e)}let kg=e=>!Fs(e);function gw(e){e&&(kg=t=>t.startsWith("on")?!Fs(t):e(t))}try{gw(require("@emotion/is-prop-valid").default)}catch{}function vw(e,t,o){const n={};for(const a in e)a==="values"&&typeof e.values=="object"||(kg(a)||o===!0&&Fs(a)||!t&&!Fs(a)||e.draggable&&a.startsWith("onDrag"))&&(n[a]=e[a]);return n}function yw(e,t,o,n){const a=C.useMemo(()=>{const s=xg();return $u(s,t,Wu(n),e.transformTemplate),{...s.attrs,style:{...s.style}}},[t]);if(e.style){const s={};bg(s,e.style,e),a.style={...s,...a.style}}return a}function xw(e=!1){return(o,n,a,{latestValues:s},r)=>{const l=(_u(o)?yw:fw)(n,s,r,o),u=vw(n,typeof o=="string",e),d=o!==C.Fragment?{...u,...l,ref:a}:{},{children:p}=n,m=C.useMemo(()=>ae(p)?p.get():p,[p]);return C.createElement(o,{...d,children:m})}}function ww(e,t){return function(n,{forwardMotionProps:a}={forwardMotionProps:!1}){const r={..._u(n)?cw:dw,preloadedFeatures:e,useRender:xw(a),createVisualElement:t,Component:n};return Y2(r)}}const pl={current:null},Cg={current:!1};function bw(){if(Cg.current=!0,!!Iu)if(window.matchMedia){const e=window.matchMedia("(prefers-reduced-motion)"),t=()=>pl.current=e.matches;e.addListener(t),t()}else pl.current=!1}function kw(e,t,o){for(const n in t){const a=t[n],s=o[n];if(ae(a))e.addValue(n,a);else if(ae(s))e.addValue(n,rt(a,{owner:e}));else if(s!==a)if(e.hasValue(n)){const r=e.getValue(n);r.liveStyle===!0?r.jump(a):r.hasAnimated||r.set(a)}else{const r=e.getStaticValue(n);e.addValue(n,rt(r!==void 0?r:a,{owner:e}))}}for(const n in o)t[n]===void 0&&e.removeValue(n);return t}const sn=new WeakMap,Cw=[...mh,xe,Qt],Sw=e=>Cw.find(dh(e)),gm=["AnimationStart","AnimationComplete","Update","BeforeLayoutMeasure","LayoutMeasure","LayoutAnimationStart","LayoutAnimationComplete"];class Sg{scrapeMotionValuesFromProps(t,o,n){return{}}constructor({parent:t,props:o,presenceContext:n,reducedMotionConfig:a,blockInitialAnimation:s,visualState:r},i={}){this.current=null,this.children=new Set,this.isVariantNode=!1,this.isControllingVariants=!1,this.shouldReduceMotion=null,this.values=new Map,this.KeyframeResolver=wu,this.features={},this.valueSubscriptions=new Map,this.prevMotionValues={},this.events={},this.propEventSubscriptions={},this.notifyUpdate=()=>this.notify("Update",this.latestValues),this.render=()=>{this.current&&(this.triggerBuild(),this.renderInstance(this.current,this.renderState,this.props.style,this.projection))},this.renderScheduledAt=0,this.scheduleRender=()=>{const m=mt.now();this.renderScheduledAt<m&&(this.renderScheduledAt=m,O.render(this.render,!1,!0))};const{latestValues:l,renderState:u}=r;this.latestValues=l,this.baseTarget={...l},this.initialValues=o.initial?{...l}:{},this.renderState=u,this.parent=t,this.props=o,this.presenceContext=n,this.depth=t?t.depth+1:0,this.reducedMotionConfig=a,this.options=i,this.blockInitialAnimation=!!s,this.isControllingVariants=fr(o),this.isVariantNode=mg(o),this.isVariantNode&&(this.variantChildren=new Set),this.manuallyAnimateOnMount=!!(t&&t.current);const{willChange:d,...p}=this.scrapeMotionValuesFromProps(o,{},this);for(const m in p){const v=p[m];l[m]!==void 0&&ae(v)&&v.set(l[m],!1)}}mount(t){this.current=t,sn.set(t,this),this.projection&&!this.projection.instance&&this.projection.mount(t),this.parent&&this.isVariantNode&&!this.isControllingVariants&&(this.removeFromVariantTree=this.parent.addVariantChild(this)),this.values.forEach((o,n)=>this.bindToMotionValue(n,o)),Cg.current||bw(),this.shouldReduceMotion=this.reducedMotionConfig==="never"?!1:this.reducedMotionConfig==="always"?!0:pl.current,this.parent&&this.parent.children.add(this),this.update(this.props,this.presenceContext)}unmount(){sn.delete(this.current),this.projection&&this.projection.unmount(),tt(this.notifyUpdate),tt(this.render),this.valueSubscriptions.forEach(t=>t()),this.valueSubscriptions.clear(),this.removeFromVariantTree&&this.removeFromVariantTree(),this.parent&&this.parent.children.delete(this);for(const t in this.events)this.events[t].clear();for(const t in this.features){const o=this.features[t];o&&(o.unmount(),o.isMounted=!1)}this.current=null}bindToMotionValue(t,o){this.valueSubscriptions.has(t)&&this.valueSubscriptions.get(t)();const n=So.has(t),a=o.on("change",i=>{this.latestValues[t]=i,this.props.onUpdate&&O.preRender(this.notifyUpdate),n&&this.projection&&(this.projection.isTransformDirty=!0)}),s=o.on("renderRequest",this.scheduleRender);let r;window.MotionCheckAppearSync&&(r=window.MotionCheckAppearSync(this,t,o)),this.valueSubscriptions.set(t,()=>{a(),s(),r&&r(),o.owner&&o.stop()})}sortNodePosition(t){return!this.current||!this.sortInstanceNodePosition||this.type!==t.type?0:this.sortInstanceNodePosition(this.current,t.current)}updateFeatures(){let t="animation";for(t in an){const o=an[t];if(!o)continue;const{isEnabled:n,Feature:a}=o;if(!this.features[t]&&a&&n(this.props)&&(this.features[t]=new a(this)),this.features[t]){const s=this.features[t];s.isMounted?s.update():(s.mount(),s.isMounted=!0)}}}triggerBuild(){this.build(this.renderState,this.latestValues,this.props)}measureViewportBox(){return this.current?this.measureInstanceViewportBox(this.current,this.props):Z()}getStaticValue(t){return this.latestValues[t]}setStaticValue(t,o){this.latestValues[t]=o}update(t,o){(t.transformTemplate||this.props.transformTemplate)&&this.scheduleRender(),this.prevProps=this.props,this.props=t,this.prevPresenceContext=this.presenceContext,this.presenceContext=o;for(let n=0;n<gm.length;n++){const a=gm[n];this.propEventSubscriptions[a]&&(this.propEventSubscriptions[a](),delete this.propEventSubscriptions[a]);const s="on"+a,r=t[s];r&&(this.propEventSubscriptions[a]=this.on(a,r))}this.prevMotionValues=kw(this,this.scrapeMotionValuesFromProps(t,this.prevProps,this),this.prevMotionValues),this.handleChildMotionValue&&this.handleChildMotionValue()}getProps(){return this.props}getVariant(t){return this.props.variants?this.props.variants[t]:void 0}getDefaultTransition(){return this.props.transition}getTransformPagePoint(){return this.props.transformPagePoint}getClosestVariantNode(){return this.isVariantNode?this:this.parent?this.parent.getClosestVariantNode():void 0}addVariantChild(t){const o=this.getClosestVariantNode();if(o)return o.variantChildren&&o.variantChildren.add(t),()=>o.variantChildren.delete(t)}addValue(t,o){const n=this.values.get(t);o!==n&&(n&&this.removeValue(t),this.bindToMotionValue(t,o),this.values.set(t,o),this.latestValues[t]=o.get())}removeValue(t){this.values.delete(t);const o=this.valueSubscriptions.get(t);o&&(o(),this.valueSubscriptions.delete(t)),delete this.latestValues[t],this.removeValueFromRenderState(t,this.renderState)}hasValue(t){return this.values.has(t)}getValue(t,o){if(this.props.values&&this.props.values[t])return this.props.values[t];let n=this.values.get(t);return n===void 0&&o!==void 0&&(n=rt(o===null?void 0:o,{owner:this}),this.addValue(t,n)),n}readValue(t,o){var n;let a=this.latestValues[t]!==void 0||!this.current?this.latestValues[t]:(n=this.getBaseTargetFromProps(this.props,t))!==null&&n!==void 0?n:this.readValueFromInstance(this.current,t,this.options);return a!=null&&(typeof a=="string"&&(ih(a)||sh(a))?a=parseFloat(a):!Sw(a)&&Qt.test(o)&&(a=wh(t,o)),this.setBaseTarget(t,ae(a)?a.get():a)),ae(a)?a.get():a}setBaseTarget(t,o){this.baseTarget[t]=o}getBaseTarget(t){var o;const{initial:n}=this.props;let a;if(typeof n=="string"||typeof n=="object"){const r=pu(this.props,n,(o=this.presenceContext)===null||o===void 0?void 0:o.custom);r&&(a=r[t])}if(n&&a!==void 0)return a;const s=this.getBaseTargetFromProps(this.props,t);return s!==void 0&&!ae(s)?s:this.initialValues[t]!==void 0&&a===void 0?void 0:this.baseTarget[t]}on(t,o){return this.events[t]||(this.events[t]=new Ru),this.events[t].add(o)}notify(t,...o){this.events[t]&&this.events[t].notify(...o)}}class Pg extends Sg{constructor(){super(...arguments),this.KeyframeResolver=bh}sortInstanceNodePosition(t,o){return t.compareDocumentPosition(o)&2?1:-1}getBaseTargetFromProps(t,o){return t.style?t.style[o]:void 0}removeValueFromRenderState(t,{vars:o,style:n}){delete o[t],delete n[t]}}function Pw(e){return window.getComputedStyle(e)}class jg extends Pg{constructor(){super(...arguments),this.type="html",this.renderInstance=pg}readValueFromInstance(t,o){if(So.has(o)){const n=Su(o);return n&&n.default||0}else{const n=Pw(t),a=(uh(o)?n.getPropertyValue(o):n[o])||0;return typeof a=="string"?a.trim():a}}measureInstanceViewportBox(t,{transformPagePoint:o}){return Qh(t,o)}build(t,o,n){Uu(t,o,n.transformTemplate)}scrapeMotionValuesFromProps(t,o,n){return Fu(t,o,n)}handleChildMotionValue(){this.childSubscription&&(this.childSubscription(),delete this.childSubscription);const{children:t}=this.props;ae(t)&&(this.childSubscription=t.on("change",o=>{this.current&&(this.current.textContent=`${o}`)}))}}class Eg extends Pg{constructor(){super(...arguments),this.type="svg",this.isSVGTag=!1,this.measureInstanceViewportBox=Z}getBaseTargetFromProps(t,o){return t[o]}readValueFromInstance(t,o){if(So.has(o)){const n=Su(o);return n&&n.default||0}return o=fg.has(o)?o:Du(o),t.getAttribute(o)}scrapeMotionValuesFromProps(t,o,n){return vg(t,o,n)}build(t,o,n){$u(t,o,this.isSVGTag,n.transformTemplate)}renderInstance(t,o,n,a){hg(t,o,n,a)}mount(t){this.isSVGTag=Wu(t.tagName),super.mount(t)}}const jw=(e,t)=>_u(e)?new Eg(t):new jg(t,{allowProjection:e!==C.Fragment}),Ew=ww({...bx,...F2,...T2,...B2},jw),I=gy(Ew);class Aw extends C.Component{getSnapshotBeforeUpdate(t){const o=this.props.childRef.current;if(o&&t.isPresent&&!this.props.isPresent){const n=this.props.sizeRef.current;n.height=o.offsetHeight||0,n.width=o.offsetWidth||0,n.top=o.offsetTop,n.left=o.offsetLeft}return null}componentDidUpdate(){}render(){return this.props.children}}function qw({children:e,isPresent:t}){const o=C.useId(),n=C.useRef(null),a=C.useRef({width:0,height:0,top:0,left:0}),{nonce:s}=C.useContext(wa);return C.useInsertionEffect(()=>{const{width:r,height:i,top:l,left:u}=a.current;if(t||!n.current||!r||!i)return;n.current.dataset.motionPopId=o;const d=document.createElement("style");return s&&(d.nonce=s),document.head.appendChild(d),d.sheet&&d.sheet.insertRule(`
          [data-motion-pop-id="${o}"] {
            position: absolute !important;
            width: ${r}px !important;
            height: ${i}px !important;
            top: ${l}px !important;
            left: ${u}px !important;
          }
        `),()=>{document.head.removeChild(d)}},[t]),c.jsx(Aw,{isPresent:t,childRef:n,sizeRef:a,children:C.cloneElement(e,{ref:n})})}const Tw=({children:e,initial:t,isPresent:o,onExitComplete:n,custom:a,presenceAffectsLayout:s,mode:r})=>{const i=mn(zw),l=C.useId(),u=C.useCallback(p=>{i.set(p,!0);for(const m of i.values())if(!m)return;n&&n()},[i,n]),d=C.useMemo(()=>({id:l,initial:t,isPresent:o,custom:a,onExitComplete:u,register:p=>(i.set(p,!1),()=>i.delete(p))}),s?[Math.random(),u]:[o,u]);return C.useMemo(()=>{i.forEach((p,m)=>i.set(m,!1))},[o]),C.useEffect(()=>{!o&&!i.size&&n&&n()},[o]),r==="popLayout"&&(e=c.jsx(qw,{isPresent:o,children:e})),c.jsx(mr.Provider,{value:d,children:e})};function zw(){return new Map}const $a=e=>e.key||"";function vm(e){const t=[];return C.Children.forEach(e,o=>{C.isValidElement(o)&&t.push(o)}),t}const Qo=({children:e,exitBeforeEnter:t,custom:o,initial:n=!0,onExitComplete:a,presenceAffectsLayout:s=!0,mode:r="sync"})=>{const i=C.useMemo(()=>vm(e),[e]),l=i.map($a),u=C.useRef(!0),d=C.useRef(i),p=mn(()=>new Map),[m,v]=C.useState(i),[x,y]=C.useState(i);ba(()=>{u.current=!1,d.current=i;for(let f=0;f<x.length;f++){const g=$a(x[f]);l.includes(g)?p.delete(g):p.get(g)!==!0&&p.set(g,!1)}},[x,l.length,l.join("-")]);const b=[];if(i!==m){let f=[...i];for(let g=0;g<x.length;g++){const w=x[g],k=$a(w);l.includes(k)||(f.splice(g,0,w),b.push(w))}r==="wait"&&b.length&&(f=b),y(vm(f)),v(i);return}const{forceRender:h}=C.useContext(Ou);return c.jsx(c.Fragment,{children:x.map(f=>{const g=$a(f),w=i===x||l.includes(g),k=()=>{if(p.has(g))p.set(g,!0);else return;let j=!0;p.forEach(A=>{A||(j=!1)}),j&&(h==null||h(),y(d.current),a&&a())};return c.jsx(Tw,{isPresent:w,initial:!u.current||n?void 0:!1,custom:w?void 0:o,presenceAffectsLayout:s,mode:r,onExitComplete:w?void 0:k,children:f},g)})})};function Bs(e){const t=mn(()=>rt(e)),{isStatic:o}=C.useContext(wa);if(o){const[,n]=C.useState(e);C.useEffect(()=>t.on("change",n),[])}return t}function Ag(e,t){const o=Bs(t()),n=()=>o.set(t());return n(),ba(()=>{const a=()=>O.preRender(n,!1,!0),s=e.map(r=>r.on("change",a));return()=>{s.forEach(r=>r()),tt(n)}}),o}const Mw=e=>e&&typeof e=="object"&&e.mix,Nw=e=>Mw(e)?e.mix:void 0;function Rw(...e){const t=!Array.isArray(e[0]),o=t?0:-1,n=e[0+o],a=e[1+o],s=e[2+o],r=e[3+o],i=qu(a,s,{mixer:Nw(s[0]),...r});return t?i(n):i}function Dw(e){Fn.current=[],e();const t=Ag(Fn.current,e);return Fn.current=void 0,t}function Wa(e,t,o,n){if(typeof e=="function")return Dw(e);const a=typeof t=="function"?t:Rw(t,o,n);return Array.isArray(e)?ym(e,a):ym([e],([s])=>a(s))}function ym(e,t){const o=mn(()=>[]);return Ag(e,()=>{o.length=0;const n=e.length;for(let a=0;a<n;a++)o[a]=e[a].get();return t(o)})}function xm(e){return typeof e=="number"?e:parseFloat(e)}function fl(e,t={}){const{isStatic:o}=C.useContext(wa),n=C.useRef(null),a=Bs(ae(e)?xm(e.get()):e),s=C.useRef(a.get()),r=C.useRef(()=>{}),i=()=>{const u=n.current;u&&u.time===0&&u.sample(se.delta),l(),n.current=F1({keyframes:[a.get(),s.current],velocity:a.getVelocity(),type:"spring",restDelta:.001,restSpeed:.01,...t,onUpdate:r.current})},l=()=>{n.current&&n.current.stop()};return C.useInsertionEffect(()=>a.attach((u,d)=>o?d(u):(s.current=u,r.current=d,O.update(i),a.get()),l),[JSON.stringify(t)]),ba(()=>{if(ae(e))return e.on("change",u=>a.set(xm(u)))},[a]),a}function Gu(e,t,o){var n;if(typeof e=="string"){let a=document;o?((n=o[e])!==null&&n!==void 0||(o[e]=a.querySelectorAll(e)),e=o[e]):e=a.querySelectorAll(e)}else e instanceof Element&&(e=[e]);return Array.from(e||[])}const is=new WeakMap;let Tt;function Lw(e,t){if(t){const{inlineSize:o,blockSize:n}=t[0];return{width:o,height:n}}else return e instanceof SVGElement&&"getBBox"in e?e.getBBox():{width:e.offsetWidth,height:e.offsetHeight}}function Ow({target:e,contentRect:t,borderBoxSize:o}){var n;(n=is.get(e))===null||n===void 0||n.forEach(a=>{a({target:e,contentSize:t,get size(){return Lw(e,o)}})})}function Vw(e){e.forEach(Ow)}function Iw(){typeof ResizeObserver>"u"||(Tt=new ResizeObserver(Vw))}function _w(e,t){Tt||Iw();const o=Gu(e);return o.forEach(n=>{let a=is.get(n);a||(a=new Set,is.set(n,a)),a.add(t),Tt==null||Tt.observe(n)}),()=>{o.forEach(n=>{const a=is.get(n);a==null||a.delete(t),a!=null&&a.size||Tt==null||Tt.unobserve(n)})}}const ls=new Set;let $n;function Fw(){$n=()=>{const e={width:window.innerWidth,height:window.innerHeight},t={target:window,size:e,contentSize:e};ls.forEach(o=>o(t))},window.addEventListener("resize",$n)}function Bw(e){return ls.add(e),$n||Fw(),()=>{ls.delete(e),!ls.size&&$n&&($n=void 0)}}function Uw(e,t){return typeof e=="function"?Bw(e):_w(e,t)}const $w=50,wm=()=>({current:0,offset:[],progress:0,scrollLength:0,targetOffset:0,targetLength:0,containerLength:0,velocity:0}),Ww=()=>({time:0,x:wm(),y:wm()}),Gw={x:{length:"Width",position:"Left"},y:{length:"Height",position:"Top"}};function bm(e,t,o,n){const a=o[t],{length:s,position:r}=Gw[t],i=a.current,l=o.time;a.current=e[`scroll${r}`],a.scrollLength=e[`scroll${s}`]-e[`client${s}`],a.offset.length=0,a.offset[0]=0,a.offset[1]=a.scrollLength,a.progress=Yt(0,a.scrollLength,a.current);const u=n-l;a.velocity=u>$w?0:Pu(a.current-i,u)}function Hw(e,t,o){bm(e,"x",t,o),bm(e,"y",t,o),t.time=o}function Kw(e,t){const o={x:0,y:0};let n=e;for(;n&&n!==t;)if(n instanceof HTMLElement)o.x+=n.offsetLeft,o.y+=n.offsetTop,n=n.offsetParent;else if(n.tagName==="svg"){const a=n.getBoundingClientRect();n=n.parentElement;const s=n.getBoundingClientRect();o.x+=a.left-s.left,o.y+=a.top-s.top}else if(n instanceof SVGGraphicsElement){const{x:a,y:s}=n.getBBox();o.x+=a,o.y+=s;let r=null,i=n.parentNode;for(;!r;)i.tagName==="svg"&&(r=i),i=n.parentNode;n=r}else break;return o}const Qw={All:[[0,0],[1,1]]},hl={start:0,center:.5,end:1};function km(e,t,o=0){let n=0;if(e in hl&&(e=hl[e]),typeof e=="string"){const a=parseFloat(e);e.endsWith("px")?n=a:e.endsWith("%")?e=a/100:e.endsWith("vw")?n=a/100*document.documentElement.clientWidth:e.endsWith("vh")?n=a/100*document.documentElement.clientHeight:e=a}return typeof e=="number"&&(n=t*e),o+n}const Yw=[0,0];function Xw(e,t,o,n){let a=Array.isArray(e)?e:Yw,s=0,r=0;return typeof e=="number"?a=[e,e]:typeof e=="string"&&(e=e.trim(),e.includes(" ")?a=e.split(" "):a=[e,hl[e]?e:"0"]),s=km(a[0],o,n),r=km(a[1],t),s-r}const Zw={x:0,y:0};function Jw(e){return"getBBox"in e&&e.tagName!=="svg"?e.getBBox():{width:e.clientWidth,height:e.clientHeight}}function eb(e,t,o){const{offset:n=Qw.All}=o,{target:a=e,axis:s="y"}=o,r=s==="y"?"height":"width",i=a!==e?Kw(a,e):Zw,l=a===e?{width:e.scrollWidth,height:e.scrollHeight}:Jw(a),u={width:e.clientWidth,height:e.clientHeight};t[s].offset.length=0;let d=!t[s].interpolate;const p=n.length;for(let m=0;m<p;m++){const v=Xw(n[m],u[r],l[r],i[s]);!d&&v!==t[s].interpolatorOffsets[m]&&(d=!0),t[s].offset[m]=v}d&&(t[s].interpolate=qu(t[s].offset,Tu(n)),t[s].interpolatorOffsets=[...t[s].offset]),t[s].progress=t[s].interpolate(t[s].current)}function tb(e,t=e,o){if(o.x.targetOffset=0,o.y.targetOffset=0,t!==e){let n=t;for(;n&&n!==e;)o.x.targetOffset+=n.offsetLeft,o.y.targetOffset+=n.offsetTop,n=n.offsetParent}o.x.targetLength=t===e?t.scrollWidth:t.clientWidth,o.y.targetLength=t===e?t.scrollHeight:t.clientHeight,o.x.containerLength=e.clientWidth,o.y.containerLength=e.clientHeight}function ob(e,t,o,n={}){return{measure:()=>tb(e,n.target,o),update:a=>{Hw(e,o,a),(n.offset||n.target)&&eb(e,o,n)},notify:()=>t(o)}}const Cn=new WeakMap,Cm=new WeakMap,ti=new WeakMap,Sm=e=>e===document.documentElement?window:e;function Hu(e,{container:t=document.documentElement,...o}={}){let n=ti.get(t);n||(n=new Set,ti.set(t,n));const a=Ww(),s=ob(t,e,a,o);if(n.add(s),!Cn.has(t)){const i=()=>{for(const m of n)m.measure()},l=()=>{for(const m of n)m.update(se.timestamp)},u=()=>{for(const m of n)m.notify()},d=()=>{O.read(i,!1,!0),O.read(l,!1,!0),O.update(u,!1,!0)};Cn.set(t,d);const p=Sm(t);window.addEventListener("resize",d,{passive:!0}),t!==document.documentElement&&Cm.set(t,Uw(t,d)),p.addEventListener("scroll",d,{passive:!0})}const r=Cn.get(t);return O.read(r,!1,!0),()=>{var i;tt(r);const l=ti.get(t);if(!l||(l.delete(s),l.size))return;const u=Cn.get(t);Cn.delete(t),u&&(Sm(t).removeEventListener("scroll",u),(i=Cm.get(t))===null||i===void 0||i(),window.removeEventListener("resize",u))}}function qg(e,t){let o;const n=()=>{const{currentTime:a}=t,r=(a===null?0:a.value)/100;o!==r&&e(r),o=r};return O.update(n,!0),()=>tt(n)}function nb({source:e,container:t,axis:o="y"}){e&&(t=e);const n={value:0},a=Hu(s=>{n.value=s[o].progress*100},{container:t,axis:o});return{currentTime:n,cancel:a}}const oi=new Map;function Tg({source:e,container:t=document.documentElement,axis:o="y"}={}){e&&(t=e),oi.has(t)||oi.set(t,{});const n=oi.get(t);return n[o]||(n[o]=Nh()?new ScrollTimeline({source:t,axis:o}):nb({source:t,axis:o})),n[o]}function ab(e){return e.length===2}function zg(e){return e&&(e.target||e.offset)}function sb(e,t){return ab(e)||zg(t)?Hu(o=>{e(o[t.axis].progress,o)},t):qg(e,Tg(t))}function rb(e,t){if(e.flatten(),zg(t))return e.pause(),Hu(o=>{e.time=e.duration*o[t.axis].progress},t);{const o=Tg(t);return e.attachTimeline?e.attachTimeline(o,n=>(n.pause(),qg(a=>{n.time=n.duration*a},o))):pe}}function ib(e,{axis:t="y",...o}={}){const n={axis:t,...o};return typeof e=="function"?sb(e,n):rb(e,n)}function Pm(e,t){Ty(!!(!t||t.current))}const lb=()=>({scrollX:rt(0),scrollY:rt(0),scrollXProgress:rt(0),scrollYProgress:rt(0)});function ub({container:e,target:t,layoutEffect:o=!0,...n}={}){const a=mn(lb);return(o?ba:C.useEffect)(()=>(Pm("target",t),Pm("container",e),ib((r,{x:i,y:l})=>{a.scrollX.set(i.current),a.scrollXProgress.set(i.progress),a.scrollY.set(l.current),a.scrollYProgress.set(l.progress)},{...n,container:(e==null?void 0:e.current)||void 0,target:(t==null?void 0:t.current)||void 0})),[e,t,JSON.stringify(n.offset)]),a}function cb(e,t=100,o){const n=o({...e,keyframes:[0,t]}),a=Math.min(qh(n),sl);return{type:"keyframes",ease:s=>n.next(a*s).value/t,duration:ct(a)}}function Ku(e){return typeof e=="object"&&!Array.isArray(e)}function Mg(e,t,o,n){return typeof e=="string"&&Ku(t)?Gu(e,o,n):e instanceof NodeList?Array.from(e):Array.isArray(e)?e:[e]}function jm(e,t,o,n){var a;return typeof t=="number"?t:t.startsWith("-")||t.startsWith("+")?Math.max(0,e+parseFloat(t)):t==="<"?o:(a=n.get(t))!==null&&a!==void 0?a:e}const db=(e,t,o)=>{const n=t-e;return((o-e)%n+n)%n+e};function mb(e,t){return Ph(e)?e[db(0,e.length,t)]:e}function pb(e,t,o){for(let n=0;n<e.length;n++){const a=e[n];a.at>t&&a.at<o&&(cr(e,a),n--)}}function fb(e,t,o,n,a,s){pb(e,a,s);for(let r=0;r<t.length;r++)e.push({value:t[r],at:H(a,s,n[r]),easing:mb(o,r)})}function hb(e,t){return e.at===t.at?e.value===null?1:t.value===null?-1:0:e.at-t.at}const gb="easeInOut";function vb(e,{defaultTransition:t={},...o}={},n,a){const s=t.duration||.3,r=new Map,i=new Map,l={},u=new Map;let d=0,p=0,m=0;for(let v=0;v<e.length;v++){const x=e[v];if(typeof x=="string"){u.set(x,p);continue}else if(!Array.isArray(x)){u.set(x.name,jm(p,x.at,d,u));continue}let[y,b,h={}]=x;h.at!==void 0&&(p=jm(p,h.at,d,u));let f=0;const g=(w,k,j,A=0,P=0)=>{const M=yb(w),{delay:T=0,times:B=Tu(M),type:Ve="keyframes",...pt}=k;let{ease:Et=t.ease||"easeOut",duration:Ie}=k;const to=typeof T=="function"?T(A,P):T,X=M.length,E=lr(Ve)?Ve:a==null?void 0:a[Ve];if(X<=2&&E){let ee=100;if(X===2&&bb(M)){const pn=M[1]-M[0];ee=Math.abs(pn)}const oo={...pt};Ie!==void 0&&(oo.duration=ut(Ie));const ot=cb(oo,ee,E);Et=ot.ease,Ie=ot.duration}Ie??(Ie=s);const N=p+to,D=N+Ie;B.length===1&&B[0]===0&&(B[1]=1);const W=B.length-M.length;W>0&&Ah(B,W),M.length===1&&M.unshift(null),fb(j,M,Et,B,N,D),f=Math.max(to+Ie,f),m=Math.max(D,m)};if(ae(y)){const w=Em(y,i);g(b,h,Am("default",w))}else{const w=Mg(y,b,n,l),k=w.length;for(let j=0;j<k;j++){b=b,h=h;const A=w[j],P=Em(A,i);for(const M in b)g(b[M],xb(h,M),Am(M,P),j,k)}}d=p,p+=f}return i.forEach((v,x)=>{for(const y in v){const b=v[y];b.sort(hb);const h=[],f=[],g=[];for(let k=0;k<b.length;k++){const{at:j,value:A,easing:P}=b[k];h.push(A),f.push(Yt(0,m,j)),g.push(P||"easeOut")}f[0]!==0&&(f.unshift(0),h.unshift(h[0]),g.unshift(gb)),f[f.length-1]!==1&&(f.push(1),h.push(null)),r.has(x)||r.set(x,{keyframes:{},transition:{}});const w=r.get(x);w.keyframes[y]=h,w.transition[y]={...t,duration:m,ease:g,times:f,...o}}}),r}function Em(e,t){return!t.has(e)&&t.set(e,{}),t.get(e)}function Am(e,t){return t[e]||(t[e]=[]),t[e]}function yb(e){return Array.isArray(e)?e:[e]}function xb(e,t){return e&&e[t]?{...e,...e[t]}:{...e}}const wb=e=>typeof e=="number",bb=e=>e.every(wb);function kb(e,t){return e in t}class Cb extends Sg{constructor(){super(...arguments),this.type="object"}readValueFromInstance(t,o){if(kb(o,t)){const n=t[o];if(typeof n=="string"||typeof n=="number")return n}}getBaseTargetFromProps(){}removeValueFromRenderState(t,o){delete o.output[t]}measureInstanceViewportBox(){return Z()}build(t,o){Object.assign(t.output,o)}renderInstance(t,{output:o}){Object.assign(t,o)}sortInstanceNodePosition(){return 0}}function Sb(e){const t={presenceContext:null,props:{},visualState:{renderState:{transform:{},transformOrigin:{},style:{},vars:{},attrs:{}},latestValues:{}}},o=ng(e)?new Eg(t):new jg(t);o.mount(e),sn.set(e,o)}function Pb(e){const t={presenceContext:null,props:{},visualState:{renderState:{output:{}},latestValues:{}}},o=new Cb(t);o.mount(e),sn.set(e,o)}function jb(e,t){return ae(e)||typeof e=="number"||typeof e=="string"&&!Ku(t)}function Ng(e,t,o,n){const a=[];if(jb(e,t))a.push(ag(e,Ku(t)&&t.default||t,o&&(o.default||o)));else{const s=Mg(e,t,n),r=s.length;for(let i=0;i<r;i++){const l=s[i],u=l instanceof Element?Sb:Pb;sn.has(l)||u(l);const d=sn.get(l),p={...o};"delay"in p&&typeof p.delay=="function"&&(p.delay=p.delay(i,r)),a.push(...Lu(d,{...t,transition:p},{}))}}return a}function Eb(e,t,o){const n=[];return vb(e,t,o,{spring:ju}).forEach(({keyframes:s,transition:r},i)=>{n.push(...Ng(i,s,r))}),n}function Ab(e){return Array.isArray(e)&&Array.isArray(e[0])}function qb(e){function t(o,n,a){let s=[];return Ab(o)?s=Eb(o,n,e):s=Ng(o,n,a,e),new Rh(s)}return t}const Tb=qb(),zb={some:0,all:1};function Mb(e,t,{root:o,margin:n,amount:a="some"}={}){const s=Gu(e),r=new WeakMap,i=u=>{u.forEach(d=>{const p=r.get(d.target);if(d.isIntersecting!==!!p)if(d.isIntersecting){const m=t(d);typeof m=="function"?r.set(d.target,m):l.unobserve(d.target)}else p&&(p(d),r.delete(d.target))})},l=new IntersectionObserver(i,{root:o,rootMargin:n,threshold:typeof a=="number"?a:zb[a]});return s.forEach(u=>l.observe(u)),()=>l.disconnect()}function Rg(e,{root:t,margin:o,amount:n,once:a=!1}={}){const[s,r]=C.useState(!1);return C.useEffect(()=>{if(!e.current||a&&s)return;const i=()=>(r(!0),a?void 0:()=>r(!1)),l={root:t&&t.current||void 0,margin:o,amount:n};return Mb(e.current,i,l)},[t,e,o,a,n]),s}const qm=["habilidade","oferta","cliente","renda"];function Nb({onDone:e}){const[t,o]=C.useState(0),[n,a]=C.useState(2016);return C.useEffect(()=>{const s=[];s.push(window.setTimeout(()=>o(1),350)),qm.forEach((l,u)=>s.push(window.setTimeout(()=>o(2+u),900+u*380))),s.push(window.setTimeout(()=>o(6),2550)),s.push(window.setTimeout(()=>o(7),4100)),s.push(window.setTimeout(e,4700));let r=2016;const i=window.setInterval(()=>{r+=1,a(Math.min(r,2026)),r>=2026&&clearInterval(i)},70);return()=>{s.forEach(clearTimeout),clearInterval(i)}},[e]),c.jsx(Qo,{children:t<7&&c.jsxs(I.div,{className:"fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-ink-950",exit:{opacity:0},transition:{duration:.6},children:[c.jsx(I.div,{className:"absolute inset-0 opacity-[.18]",style:{backgroundImage:"linear-gradient(rgba(198,241,53,.25) 1px, transparent 1px), linear-gradient(90deg, rgba(198,241,53,.25) 1px, transparent 1px)",backgroundSize:"64px 64px",maskImage:"radial-gradient(circle at 50% 50%, black, transparent 70%)"},initial:{scale:1.25,opacity:0},animate:{scale:1,opacity:.18},transition:{duration:3.5,ease:"easeOut"}}),c.jsx(I.div,{className:"absolute h-[60vmax] w-[60vmax] rounded-full",style:{background:"radial-gradient(circle, rgba(16,185,129,.35), transparent 60%)"},initial:{scale:.2,opacity:0},animate:{scale:1,opacity:1},transition:{duration:2.6,ease:[.16,1,.3,1]}}),c.jsxs("svg",{className:"absolute inset-x-0 bottom-[18%] mx-auto w-[min(860px,92vw)]",viewBox:"0 0 860 220",fill:"none",children:[c.jsx(I.path,{d:"M10 200 L150 170 L250 182 L380 120 L470 138 L600 70 L700 84 L850 14",stroke:"url(#g)",strokeWidth:"3",strokeLinecap:"round",strokeLinejoin:"round",initial:{pathLength:0},animate:{pathLength:t>=1?1:0},transition:{duration:2.2,ease:[.65,0,.35,1]}}),c.jsx("defs",{children:c.jsxs("linearGradient",{id:"g",x1:"0",x2:"1",children:[c.jsx("stop",{stopColor:"#10b981"}),c.jsx("stop",{offset:"1",stopColor:"#c6f135"})]})})]}),c.jsxs("div",{className:"relative text-center",children:[c.jsx(I.div,{className:"font-mono text-sm tracking-[.5em] text-lime-400",initial:{opacity:0},animate:{opacity:t>=1?1:0},children:n}),c.jsx("div",{className:"relative mt-6 h-[1.3em] font-serif text-5xl italic text-white md:text-7xl",children:c.jsx(Qo,{mode:"wait",children:t>=2&&t<6&&c.jsx(I.span,{className:"absolute inset-x-0",initial:{opacity:0,y:24,filter:"blur(8px)"},animate:{opacity:1,y:0,filter:"blur(0px)"},exit:{opacity:0,y:-24,filter:"blur(8px)"},transition:{duration:.3},children:qm[t-2]},t)})}),t>=6&&c.jsxs(I.div,{initial:{opacity:0,scale:.96},animate:{opacity:1,scale:1},transition:{duration:.9,ease:[.16,1,.3,1]},className:"-mt-[1.3em]",children:[c.jsx("div",{className:"font-display text-[11vw] font-extrabold leading-[.9] tracking-tight text-white md:text-8xl",children:"A GERAÇÃO"}),c.jsx("div",{className:"font-serif text-[9vw] italic leading-[1] text-gradient md:text-7xl",children:"do dinheiro"}),c.jsx(I.div,{className:"mx-auto mt-6 h-px bg-lime-400/60",initial:{width:0},animate:{width:220},transition:{duration:1,delay:.3}})]})]}),c.jsx("button",{onClick:e,className:"absolute bottom-6 right-6 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-mist-300 transition hover:border-lime-400/60 hover:text-lime-400",children:"Pular abertura"})]},"intro")})}/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Rb=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Dg=(...e)=>e.filter((t,o,n)=>!!t&&t.trim()!==""&&n.indexOf(t)===o).join(" ").trim();/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */var Db={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lb=C.forwardRef(({color:e="currentColor",size:t=24,strokeWidth:o=2,absoluteStrokeWidth:n,className:a="",children:s,iconNode:r,...i},l)=>C.createElement("svg",{ref:l,...Db,width:t,height:t,stroke:e,strokeWidth:n?Number(o)*24/Number(t):o,className:Dg("lucide",a),...i},[...r.map(([u,d])=>C.createElement(u,d)),...Array.isArray(s)?s:[s]]));/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const R=(e,t)=>{const o=C.forwardRef(({className:n,...a},s)=>C.createElement(Lb,{ref:s,iconNode:t,className:Dg(`lucide-${Rb(e)}`,n),...a}));return o.displayName=`${e}`,o};/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qu=R("ArrowLeft",[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const da=R("ArrowRight",[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ob=R("ArrowUp",[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vb=R("BadgeCheck",[["path",{d:"M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z",key:"3c2336"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ib=R("BookA",[["path",{d:"M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20",key:"k3hazp"}],["path",{d:"m8 13 4-7 4 7",key:"4rari8"}],["path",{d:"M9.1 11h5.7",key:"1gkovt"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Lg=R("BookOpen",[["path",{d:"M12 7v14",key:"1akyts"}],["path",{d:"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z",key:"ruj8y"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const _b=R("Briefcase",[["path",{d:"M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16",key:"jecpp"}],["rect",{width:"20",height:"14",x:"2",y:"6",rx:"2",key:"i6l2r4"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Fb=R("CalendarCheck",[["path",{d:"M8 2v4",key:"1cmpym"}],["path",{d:"M16 2v4",key:"4m81vk"}],["rect",{width:"18",height:"18",x:"3",y:"4",rx:"2",key:"1hopcy"}],["path",{d:"M3 10h18",key:"8toen8"}],["path",{d:"m9 16 2 2 4-4",key:"19s6y9"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hr=R("Check",[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Bb=R("Clapperboard",[["path",{d:"M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z",key:"1tn4o7"}],["path",{d:"m6.2 5.3 3.1 3.9",key:"iuk76l"}],["path",{d:"m12.4 3.4 3.1 4",key:"6hsd6n"}],["path",{d:"M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z",key:"ltgou9"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ub=R("Clock",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["polyline",{points:"12 6 12 12 16 14",key:"68esgv"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const $b=R("Copy",[["rect",{width:"14",height:"14",x:"8",y:"8",rx:"2",ry:"2",key:"17jyea"}],["path",{d:"M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",key:"zix9uf"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Wb=R("Download",[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Gb=R("ExternalLink",[["path",{d:"M15 3h6v6",key:"1q9fwt"}],["path",{d:"M10 14 21 3",key:"gplh6r"}],["path",{d:"M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6",key:"a6xqqp"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Hb=R("FileText",[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M10 9H8",key:"b1mrlr"}],["path",{d:"M16 13H8",key:"t4e002"}],["path",{d:"M16 17H8",key:"z1uh3a"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Kb=R("FlaskConical",[["path",{d:"M10 2v7.527a2 2 0 0 1-.211.896L4.72 20.55a1 1 0 0 0 .9 1.45h12.76a1 1 0 0 0 .9-1.45l-5.069-10.127A2 2 0 0 1 14 9.527V2",key:"pzvekw"}],["path",{d:"M8.5 2h7",key:"csnxdl"}],["path",{d:"M7 16h10",key:"wp8him"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Qb=R("House",[["path",{d:"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8",key:"5wwlr5"}],["path",{d:"M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",key:"1d0kgt"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Yb=R("Info",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 16v-4",key:"1dtifu"}],["path",{d:"M12 8h.01",key:"e9boi3"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Xb=R("Instagram",[["rect",{width:"20",height:"20",x:"2",y:"2",rx:"5",ry:"5",key:"2e1cvw"}],["path",{d:"M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z",key:"9exkf1"}],["line",{x1:"17.5",x2:"17.51",y1:"6.5",y2:"6.5",key:"r4j83e"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Zb=R("LayoutGrid",[["rect",{width:"7",height:"7",x:"3",y:"3",rx:"1",key:"1g98yp"}],["rect",{width:"7",height:"7",x:"14",y:"3",rx:"1",key:"6d4xhi"}],["rect",{width:"7",height:"7",x:"14",y:"14",rx:"1",key:"nxv5o0"}],["rect",{width:"7",height:"7",x:"3",y:"14",rx:"1",key:"1bb6yr"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Jb=R("Lightbulb",[["path",{d:"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",key:"1gvzjb"}],["path",{d:"M9 18h6",key:"x1upvd"}],["path",{d:"M10 22h4",key:"ceow96"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ek=R("Link2",[["path",{d:"M9 17H7A5 5 0 0 1 7 7h2",key:"8i5ue5"}],["path",{d:"M15 7h2a5 5 0 1 1 0 10h-2",key:"1b9ql8"}],["line",{x1:"8",x2:"16",y1:"12",y2:"12",key:"1jonct"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Tm=R("ListTree",[["path",{d:"M21 12h-8",key:"1bmf0i"}],["path",{d:"M21 6H8",key:"1pqkrb"}],["path",{d:"M21 18h-8",key:"1tm79t"}],["path",{d:"M3 6v4c0 1.1.9 2 2 2h3",key:"1ywdgy"}],["path",{d:"M3 10v6c0 1.1.9 2 2 2h3",key:"2wc746"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const tk=R("Mail",[["rect",{width:"20",height:"16",x:"2",y:"4",rx:"2",key:"18n3k1"}],["path",{d:"m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7",key:"1ocrg3"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ok=R("Menu",[["line",{x1:"4",x2:"20",y1:"12",y2:"12",key:"1e0a9i"}],["line",{x1:"4",x2:"20",y1:"6",y2:"6",key:"1owob3"}],["line",{x1:"4",x2:"20",y1:"18",y2:"18",key:"yk5zj1"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const nk=R("MessageCircle",[["path",{d:"M7.9 20A9 9 0 1 0 4 16.1L2 22Z",key:"vv11sd"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ak=R("MonitorSmartphone",[["path",{d:"M18 8V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h8",key:"10dyio"}],["path",{d:"M10 19v-3.96 3.15",key:"1irgej"}],["path",{d:"M7 19h5",key:"qswx4l"}],["rect",{width:"6",height:"10",x:"16",y:"12",rx:"2",key:"1egngj"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const sk=R("Moon",[["path",{d:"M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z",key:"a7tn18"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const rk=R("Package",[["path",{d:"M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z",key:"1a0edw"}],["path",{d:"M12 22V12",key:"d0xqtd"}],["path",{d:"m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7",key:"yx3hmr"}],["path",{d:"m7.5 4.27 9 5.15",key:"1c824w"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ik=R("Palette",[["circle",{cx:"13.5",cy:"6.5",r:".5",fill:"currentColor",key:"1okk4w"}],["circle",{cx:"17.5",cy:"10.5",r:".5",fill:"currentColor",key:"f64h9f"}],["circle",{cx:"8.5",cy:"7.5",r:".5",fill:"currentColor",key:"fotxhn"}],["circle",{cx:"6.5",cy:"12.5",r:".5",fill:"currentColor",key:"qy21gx"}],["path",{d:"M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z",key:"12rzf8"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const lk=R("Presentation",[["path",{d:"M2 3h20",key:"91anmk"}],["path",{d:"M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3",key:"2k9sn8"}],["path",{d:"m7 21 5-5 5 5",key:"bip4we"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Og=R("Printer",[["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2",key:"143wyd"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6",key:"1itne7"}],["rect",{x:"6",y:"14",width:"12",height:"8",rx:"1",key:"1ue0tg"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const uk=R("Quote",[["path",{d:"M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z",key:"rib7q0"}],["path",{d:"M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z",key:"1ymkrd"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ck=R("Radio",[["path",{d:"M4.9 19.1C1 15.2 1 8.8 4.9 4.9",key:"1vaf9d"}],["path",{d:"M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5",key:"u1ii0m"}],["circle",{cx:"12",cy:"12",r:"2",key:"1c9p78"}],["path",{d:"M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5",key:"1j5fej"}],["path",{d:"M19.1 4.9C23 8.8 23 15.1 19.1 19",key:"10b0cb"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const dk=R("RotateCcw",[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const mk=R("Scale",[["path",{d:"m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z",key:"7g6ntu"}],["path",{d:"m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z",key:"ijws7r"}],["path",{d:"M7 21h10",key:"1b0cd5"}],["path",{d:"M12 3v18",key:"108xh3"}],["path",{d:"M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2",key:"3gwbw2"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pk=R("Share2",[["circle",{cx:"18",cy:"5",r:"3",key:"gq8acd"}],["circle",{cx:"6",cy:"12",r:"3",key:"w7nqdw"}],["circle",{cx:"18",cy:"19",r:"3",key:"1xt0gg"}],["line",{x1:"8.59",x2:"15.42",y1:"13.51",y2:"17.49",key:"47mynk"}],["line",{x1:"15.41",x2:"8.59",y1:"6.51",y2:"10.49",key:"1n3mei"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const fk=R("ShieldCheck",[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",key:"oel41y"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Vg=R("Sparkles",[["path",{d:"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z",key:"4pj2yx"}],["path",{d:"M20 3v4",key:"1olli1"}],["path",{d:"M22 5h-4",key:"1gvqau"}],["path",{d:"M4 17v2",key:"vumght"}],["path",{d:"M5 18H3",key:"zchphs"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const hk=R("Store",[["path",{d:"m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7",key:"ztvudi"}],["path",{d:"M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8",key:"1b2hhj"}],["path",{d:"M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4",key:"2ebpfo"}],["path",{d:"M2 7h20",key:"1fcdvo"}],["path",{d:"M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7",key:"6c3vgh"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const gk=R("Sun",[["circle",{cx:"12",cy:"12",r:"4",key:"4exip2"}],["path",{d:"M12 2v2",key:"tus03m"}],["path",{d:"M12 20v2",key:"1lh1kg"}],["path",{d:"m4.93 4.93 1.41 1.41",key:"149t6j"}],["path",{d:"m17.66 17.66 1.41 1.41",key:"ptbguv"}],["path",{d:"M2 12h2",key:"1t8f8n"}],["path",{d:"M20 12h2",key:"1q8mjw"}],["path",{d:"m6.34 17.66-1.41 1.41",key:"1m8zz5"}],["path",{d:"m19.07 4.93-1.41 1.41",key:"1shlcs"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const vk=R("Target",[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["circle",{cx:"12",cy:"12",r:"6",key:"1vlfrh"}],["circle",{cx:"12",cy:"12",r:"2",key:"1c9p78"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const yk=R("TriangleAlert",[["path",{d:"m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",key:"wmoenq"}],["path",{d:"M12 9v4",key:"juzpu7"}],["path",{d:"M12 17h.01",key:"p32p05"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xk=R("Wallet",[["path",{d:"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1",key:"18etb6"}],["path",{d:"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4",key:"xoc0q4"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const wk=R("WandSparkles",[["path",{d:"m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72",key:"ul74o6"}],["path",{d:"m14 7 3 3",key:"1r5n42"}],["path",{d:"M5 6v4",key:"ilb8ba"}],["path",{d:"M19 14v4",key:"blhpug"}],["path",{d:"M10 2v2",key:"7u0qdc"}],["path",{d:"M7 8H3",key:"zfb6yr"}],["path",{d:"M21 16h-4",key:"1cnmox"}],["path",{d:"M11 3H9",key:"1obp7u"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const bk=R("Workflow",[["rect",{width:"8",height:"8",x:"3",y:"3",rx:"2",key:"by2w9f"}],["path",{d:"M7 11v4a2 2 0 0 0 2 2h4",key:"xkn7yn"}],["rect",{width:"8",height:"8",x:"13",y:"13",rx:"2",key:"1cgmvn"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const kk=R("Wrench",[["path",{d:"M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z",key:"cbrjhi"}]]);/**
 * @license lucide-react v0.460.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ck=R("X",[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]]),Sk=`:::hook
Enquanto muitos adolescentes passam horas consumindo conteúdo na internet, existe uma geração descobrindo como transformar habilidades digitais em negócios reais. E a melhor parte? Você não precisa começar com milhares de reais, ter uma empresa ou esperar completar 18 anos para aprender a empreender.
:::

Pense no celular que está na sua mão agora. Para a maioria das pessoas, ele é uma janela: dali saem vídeos, memes, mensagens e anúncios. Para uma parte pequena — e crescente — de jovens, ele virou outra coisa: uma **ferramenta de trabalho**. O mesmo aparelho que entretém também edita vídeo, cria uma identidade visual, publica um site, responde clientes e recebe por Pix.

A diferença entre quem consome e quem produz não está no equipamento. Está em três decisões: **aprender uma habilidade que alguém valoriza, transformar essa habilidade em uma oferta clara e ter coragem de apresentar essa oferta para quem pode pagar.** Este livro existe para ajudar você nessas três decisões.

:::stats
- 10 | oportunidades detalhadas
- 12 | etapas em cada plano
- 30 | dias de plano de ação
- 0 | reais de capital obrigatório
:::

## Por que 2026 é um momento interessante para começar

Não existe "momento perfeito" para empreender, mas existem momentos em que a barreira de entrada fica mais baixa. 2026 é um deles, por quatro motivos práticos:

- **As ferramentas profissionais ficaram gratuitas ou baratas.** Canva, Figma, CapCut, DaVinci Resolve, Google Sheets, Notion e as versões gratuitas de ferramentas de automação têm planos sem custo que dão conta de projetos reais. Há poucos anos, parte disso exigia licenças caras.
- **A inteligência artificial virou assistente de produção.** Ferramentas como ChatGPT, Claude e Adobe Firefly aceleram rascunhos, roteiros, variações de anúncios e pesquisa. Isso não substitui critério — mas reduz o tempo entre a ideia e a primeira versão.
- **Pequenas empresas precisam de presença digital, mas não têm tempo para ela.** A pizzaria, a clínica, o salão e a loja do bairro sabem que precisam de Instagram, Google e site organizados — e muitas não têm ninguém para cuidar disso.
- **Vídeo curto virou a linguagem padrão.** Reels, TikTok e Shorts criaram uma demanda constante por edição, roteiro e legenda. Toda empresa que quer aparecer precisa de vídeo, toda semana.

:::info Uma observação honesta
Ferramentas acessíveis também significam mais concorrência. Por isso, ao longo do livro, a pergunta não é só "como fazer", mas "como fazer **melhor do que a média**" — e cada capítulo tem uma seção inteira sobre como se destacar.
:::

## Como a internet abriu oportunidades para jovens

Antes, quem queria vender um serviço dependia de indicação local, de um ponto comercial ou de um diploma que "autorizasse" a cobrar. Hoje, o portfólio é público, o cliente pode estar em outra cidade e a reputação é construída em comentários, avaliações e resultados visíveis.

Para um adolescente, isso muda o jogo em dois pontos. Primeiro, **o cliente avalia o trabalho antes da idade**: uma identidade visual bem resolvida ou um vídeo com boa retenção falam por si. Segundo, **dá para aprender fazendo**, com projetos de estudo, versões de demonstração e pequenos trabalhos que viram portfólio.

> Ninguém pergunta a idade do editor quando o vídeo prende a atenção até o último segundo.

## Por que habilidades podem valer mais do que capital inicial

O modelo clássico de negócio começa com dinheiro: comprar estoque, alugar espaço, contratar. Os negócios deste livro começam com **habilidade + tempo + atenção ao cliente**. O "estoque" é o que você sabe fazer; o "ponto comercial" é o seu portfólio; o "capital" é o tempo que você investe aprendendo.

Isso tem uma consequência importante: o risco financeiro é baixo, mas o investimento de tempo é real. Quem promete renda sem esforço está vendendo outra coisa — normalmente um curso ou um golpe.

:::table Capital versus habilidade
| | Negócio tradicional | Negócio de habilidade |
|---|---|---|
| O que você investe primeiro | Dinheiro (estoque, ponto, máquinas) | Tempo de aprendizado e prática |
| Risco de perder dinheiro | Alto | Baixo |
| O que gera confiança | Fachada, marca, tempo de mercado | Portfólio, resultado, atendimento |
| Como cresce | Mais capital | Mais valor por cliente, processos e equipe |
:::

## Como começar sem estrutura empresarial

Você não precisa de CNPJ, logotipo, site próprio ou escritório para fazer o primeiro trabalho. Precisa de quatro coisas:

1. **Uma habilidade com resultado visível** (um vídeo editado, uma arte, um site de demonstração).
2. **Uma oferta clara**: o que você faz, para quem, em quanto tempo e por quanto.
3. **Um canal de contato** profissional (WhatsApp separado, e-mail com seu nome, perfil com portfólio).
4. **Um responsável envolvido**, se você tiver menos de 18 anos — para orientar, revisar acordos e, quando necessário, receber pagamentos. O capítulo especial "Empreender sendo menor de idade" explica isso em detalhes, com base na lei brasileira.

A estrutura formal (MEI, nota fiscal, contrato elaborado) vem **depois**, quando existir faturamento recorrente — e, no caso de menores, seguindo as regras de capacidade civil que o capítulo especial explica.

## Dinheiro rápido versus fonte de renda

Esta é a distinção mais importante do livro. **Dinheiro rápido** é um evento: uma venda, um bico, um golpe de sorte. **Fonte de renda** é um sistema: uma habilidade que melhora, clientes que voltam, um processo que se repete e um preço que sobe com a reputação.

:::table A diferença na prática
| | Dinheiro rápido | Fonte de renda |
|---|---|---|
| Pergunta inicial | "Como ganho R$ 500 essa semana?" | "Que problema eu resolvo melhor a cada mês?" |
| Relação com o cliente | Única | Recorrente |
| Preço | Definido pelo desespero | Definido pelo valor entregue |
| Depois de 6 meses | Você recomeça do zero | Você tem portfólio, indicações e processo |
:::

As dez oportunidades a seguir foram escolhidas porque **todas podem virar fonte de renda**. Algumas são mais rápidas de começar (edição de vídeo, marketing local); outras exigem mais estudo, mas têm teto maior (sites, automações, design premium). O próximo capítulo traz um mapa para você comparar e escolher.

:::tip Como ler este livro
Leia o mapa, escolha **no máximo duas** oportunidades que combinam com você e leia esses capítulos com atenção total. Depois leia os capítulos extras e o especial sobre menores de idade. Por fim, siga o plano de 30 dias. Ler as dez ideias por curiosidade é ótimo — tentar executar as dez ao mesmo tempo é a forma mais rápida de não terminar nenhuma.
:::

> O objetivo não é ganhar dinheiro uma vez. É se tornar alguém por quem as pessoas pagam de novo.
`,Pk=`:::hook
Escolher bem economiza meses. Antes de mergulhar em qualquer capítulo, olhe o mapa inteiro: cada caminho tem um custo, um ritmo e um tipo de cliente diferente.
:::

## Como usar este mapa

Cada oportunidade recebeu notas de 1 a 5 em critérios que importam para quem está começando. **São estimativas ilustrativas**, baseadas na natureza de cada atividade — não medições, nem promessas de renda. Use as notas para comparar caminhos entre si, não para prever quanto você vai ganhar.

- **Custo inicial:** quanto você precisa gastar antes do primeiro cliente, considerando planos gratuitos.
- **Dificuldade:** quanto estudo e prática são necessários para entregar com qualidade profissional.
- **Preparo:** tempo estimado até ter portfólio e oferta prontos, estudando algumas horas por dia.
- **Recorrência:** chance de o mesmo cliente pagar todo mês.
- **Crescimento:** quanto o negócio pode crescer em preço, volume e equipe.

:::compare
:::

## Três perfis, três pontos de partida

### Você gosta de visual e estética
Comece por **Design premium (01)** ou **Apresentações (10)**. As duas usam as mesmas ferramentas (Canva e Figma) e o mesmo olhar para composição — e uma alimenta o portfólio da outra.

### Você gosta de tecnologia e lógica
Comece por **Sites (02)** e, depois de alguns projetos, avance para **Automações (08)**. Quem entrega um site já conhece o processo do cliente — e é exatamente aí que aparecem as oportunidades de automação.

### Você vive nas redes sociais
Comece por **Edição de vídeos curtos (03)** ou **Marketing local (05)**. São as entradas mais rápidas, com alta chance de contrato mensal. Com o tempo, a experiência leva naturalmente a **Criativos com IA (04)** e **Conteúdo próprio (09)**.

:::pro A regra das duas habilidades
Os profissionais que crescem mais rápido combinam duas habilidades complementares: design + apresentações, vídeo + marketing local, sites + automações, conteúdo + produtos digitais. Uma habilidade traz o cliente; a segunda aumenta quanto ele investe com você.
:::

## O que todas têm em comum

:::flow
- Aprender o básico
- Criar 3 a 5 peças de portfólio
- Montar uma oferta clara
- Prospectar com cuidado
- Entregar e pedir depoimento
- Transformar em pacote recorrente
:::

Esse ciclo se repete em todos os capítulos. O que muda é o tipo de cliente, as ferramentas e a forma de cobrar. Por isso cada capítulo segue as mesmas 12 etapas: assim você compara caminhos com facilidade e sabe exatamente onde está em cada um.

> A melhor oportunidade não é a que paga mais. É a que você consegue executar bem por tempo suficiente para ela começar a pagar.
`,jk=`:::hook
Uma empresa que gasta R$ 5 mil por mês em anúncios não está procurando "uma arte barata". Ela está procurando alguém que faça cada real de anúncio parecer mais caro, mais confiável e mais desejável. Esse alguém pode ser você.
:::

## A oportunidade

O mercado de design tem dois andares. No térreo, milhares de pessoas vendem "posts por R$ 10" para quem compra pelo menor preço. No andar de cima, empresas com faturamento consistente contratam **design como investimento**: identidade visual, reposicionamento de marca, materiais de venda, cardápios, apresentações comerciais e criativos para anúncios.

O que muda entre os dois andares não é só o preço — é a **conversa**. No térreo, o cliente pede "uma arte". No andar de cima, ele quer resolver um problema de negócio: parecer mais premium para justificar um preço maior, unificar a comunicação de três unidades, lançar um produto novo, melhorar a taxa de conversão de anúncios.

Quem paga por isso:

- **Clínicas** (odontológicas, estéticas, de fisioterapia), que vendem serviços de ticket alto e dependem de transmitir confiança.
- **Imobiliárias, arquitetos e construtoras**, que vendem com imagem.
- **Restaurantes, cafés e hamburguerias com proposta diferenciada**, que precisam de cardápio, embalagem e redes coerentes.
- **Academias boutique, estúdios de pilates e escolas de idiomas**, que concorrem por mensalidade.
- **Marcas locais em expansão** (segunda unidade, franquia, loja on-line nova).

O potencial de lucro está em três pontos: **ticket maior por projeto**, **projetos que geram outros projetos** (a identidade puxa cardápio, apresentação, fachada, redes) e **contratos mensais de manutenção visual**.

:::pro Venda valor, não imagens
Ninguém compra um logotipo — compra a percepção que ele cria. Em vez de "faço sua identidade visual", diga: "Vou deixar sua marca coerente em todos os pontos de contato para que ela pareça tão profissional quanto o seu serviço." Uma frase vende um arquivo; a outra vende um resultado.
:::

## O que você precisa

### Habilidades
- **Fundamentos visuais:** hierarquia, alinhamento, contraste, espaço em branco, grid.
- **Tipografia:** saber combinar no máximo duas famílias e criar hierarquia com peso e tamanho.
- **Cor:** montar paletas com cor principal, de apoio e de destaque, e testar contraste para leitura.
- **Noções de marca:** público, posicionamento, personalidade, concorrentes.
- **Comunicação:** explicar suas escolhas em linguagem de negócio, não de designer.

### Equipamentos
Um computador é fortemente recomendado (Figma no navegador funciona bem). Dá para começar no celular com Canva, mas projetos de identidade e apresentações ficam muito mais produtivos em tela grande.

### Recursos
- Um perfil de portfólio (Behance) e um perfil profissional no Instagram.
- Um documento-modelo de proposta e um de briefing (veja os modelos neste capítulo).
- Biblioteca de referências organizada por segmento.

## Ferramentas

:::tools
- [Figma](https://www.figma.com) | Ferramenta profissional de design de interfaces e identidades, usada por agências e empresas de tecnologia. | Crie um arquivo por cliente com páginas para "Referências", "Explorações", "Apresentação" e "Entregáveis". Use componentes para logotipos e estilos para cores e textos — isso garante consistência.
- [Canva](https://www.canva.com) | Edição rápida de peças, modelos e apresentações; ótimo para entregar arquivos que o cliente consegue editar sozinho. | Depois de definir a identidade no Figma, monte um "kit de marca" no Canva (cores, fontes, logotipos) e entregue modelos editáveis de posts e stories.
- [Adobe Express](https://www.adobe.com/express/) | Criação rápida de peças, remoção de fundo e redimensionamento para vários formatos. | Use para adaptar uma peça aprovada para stories, feed e banner em minutos, mantendo a identidade.
- [Pinterest](https://www.pinterest.com) | Pesquisa de referências visuais e montagem de painéis de inspiração (moodboards). | Crie uma pasta secreta por projeto e mostre ao cliente na primeira reunião para alinhar estilo antes de desenhar.
- [Behance](https://www.behance.net) | Vitrine de portfólio usada por designers do mundo todo. | Publique cada projeto como estudo de caso: problema, processo, solução e aplicações (mockups).
- [Google Fonts](https://fonts.google.com) | Biblioteca gratuita de fontes com licença aberta, seguras para uso comercial. | Prefira fontes daqui para evitar problemas de licença ao entregar arquivos ao cliente.
- [Coolors](https://coolors.co) | Gerador de paletas de cores e verificador de contraste. | Teste combinações e confira se o texto continua legível sobre as cores escolhidas.
- [Biblioteca de Anúncios da Meta](https://www.facebook.com/ads/library) | Mostra os anúncios ativos de qualquer página no Facebook e no Instagram. | Use para descobrir quais empresas da sua região investem em anúncios — sinal claro de orçamento para marketing.
:::

## Como conseguir clientes

### Encontre empresas que investem
Empresas com orçamento deixam rastros. Procure estes sinais:

- **Anúncios ativos** na Biblioteca de Anúncios da Meta.
- **Mais de uma unidade**, ou expansão anunciada.
- **Serviços de ticket alto** (implantes, harmonização, imóveis, móveis planejados, cursos).
- **Investimento em fotografia profissional**, mas com identidade visual inconsistente — é a oportunidade mais clara: eles já gastam com imagem, só não organizaram o todo.

### Faça um diagnóstico antes de abordar
Abra o Instagram, o Google e o site da empresa e anote problemas concretos:

:::table Checklist de diagnóstico visual
| Ponto de contato | O que observar |
|---|---|
| Logotipo | Versões diferentes, baixa resolução, ilegível em tamanho pequeno |
| Cores e fontes | Cada post com um estilo diferente, sem padrão reconhecível |
| Fotos | Boas fotos usadas com textos mal posicionados por cima |
| Cardápio / tabela de preços | PDF desatualizado, difícil de ler no celular |
| Destaques do Instagram | Capas desalinhadas, sem identidade |
| Coerência | O visual "barato" não combina com o preço cobrado |
:::

### Aborde com o diagnóstico, não com o pedido
A mensagem mostra que você estudou a empresa e oferece algo útil antes de pedir qualquer coisa. Exemplo:

:::msg Instagram Primeira mensagem (direct)
Oi, [nome]! Sou [seu nome], trabalho com identidade visual para clínicas. Acompanhei o perfil de vocês e percebi que as fotos são ótimas, mas cada post usa cores e fontes diferentes — isso faz o perfil parecer menos premium do que o atendimento de vocês. Montei uma prévia de como 3 posts ficariam com uma identidade unificada. Posso te enviar? Leva 1 minuto para ver.
:::

:::msg E-mail Para empresas com e-mail comercial
Assunto: Uma ideia para deixar a marca da [empresa] mais coerente

Olá, [nome], tudo bem?

Sou [seu nome] e trabalho com design de marca para [segmento]. Analisei a presença digital da [empresa] e notei três pontos que, ajustados, deixariam a marca mais alinhada ao padrão dos seus serviços:

1. [problema específico 1]
2. [problema específico 2]
3. [problema específico 3]

Preparei uma prévia visual gratuita mostrando a diferença. Se fizer sentido, posso apresentar em 15 minutos por chamada ou mensagem.

Obrigado pela atenção,
[seu nome] · [portfólio]
:::

## Execução passo a passo

:::steps
- Escolha um segmento | Foque em um tipo de cliente (por exemplo, clínicas odontológicas). Você aprende a linguagem, as dores e as referências desse mercado — e seu portfólio fica muito mais convincente.
- Estude 20 marcas do segmento | Salve no Pinterest as que você considera premium e anote o que elas têm em comum: paleta, fotos, tipografia, tom de voz.
- Crie 3 projetos de portfólio | Faça identidades completas para **marcas fictícias** do segmento escolhido (ex.: "Clínica Aurora"), com logotipo, paleta, tipografia, posts, cardápio ou tabela e mockups. Identifique como "projeto conceitual".
- Faça 1 redesenho conceitual | Escolha uma marca real e crie uma proposta de reposicionamento, **identificada como estudo não solicitado**. Nunca diga que foi contratado por ela. Isso mostra como você pensa sobre problemas reais.
- Publique como estudo de caso | No Behance e no Instagram, conte o problema, o processo e a solução. Clientes compram raciocínio, não só imagem.
- Monte sua oferta e seus modelos | Briefing, proposta, cronograma e contrato simples (revisado por um responsável se você for menor).
- Liste 30 empresas com sinais de orçamento | Use a Biblioteca de Anúncios e o Google Maps. Faça o diagnóstico de cada uma.
- Prepare 5 prévias personalizadas | Para as 5 empresas mais promissoras, crie uma prévia rápida (3 posts ou uma capa de cardápio) com a identidade atual "melhorada".
- Aborde, acompanhe e apresente | Envie a mensagem, faça um acompanhamento após 3 a 4 dias e, se houver interesse, apresente a proposta com o diagnóstico.
- Feche, entregue e documente | Ao entregar, peça um depoimento e autorização para publicar o projeto no portfólio.
:::

:::proposal Proposta de identidade visual
**Cliente:** [Empresa] · **Data:** [dd/mm]

**Diagnóstico:** a marca usa três versões do logotipo e não tem padrão de cores, o que reduz a percepção de qualidade nos anúncios e no Instagram.

**Objetivo:** criar uma identidade coerente que transmita [sofisticação / proximidade / tecnologia] e facilite a produção de conteúdo.

**Entregáveis:** logotipo principal e variações · paleta e tipografia · manual de marca resumido (PDF) · 6 modelos editáveis no Canva · capa de destaques.

**Prazo:** 15 dias úteis, com duas rodadas de ajustes.

**Investimento:** R$ [valor] — 50% na aprovação, 50% na entrega.

**Próximo passo:** responder "aprovado" para reservar o início na data [dd/mm].
:::

## Como cobrar

Cobre **por projeto**, nunca por hora no início — o cliente compara resultados, não tempo. Defina o escopo (o que está incluso), as rodadas de ajuste e o prazo.

:::price
- Essencial | Logotipo refinado, paleta, tipografia e 6 modelos editáveis no Canva. | R$ 600 – 1.200
- Marca completa | Identidade + manual de marca + cardápio ou tabela de preços + capas de destaques + kit de lançamento. | R$ 1.500 – 3.500 | Mais escolhido
- Manutenção mensal | Até 12 peças por mês dentro da identidade, com prioridade de entrega. | R$ 700 – 1.500/mês
:::

:::chart R$ Simulação hipotética de um mês (iniciante com portfólio)
- 1 projeto Essencial | 900 | R$ 900
- 1 cliente em manutenção | 900 | R$ 900
- 2 cardápios avulsos | 800 | R$ 800
- Total bruto | 2600 | R$ 2.600
> Exemplo ilustrativo para mostrar como os pacotes se combinam. Não é uma média de mercado nem uma promessa; desconte custos, impostos (quando houver formalização) e o tempo investido.
:::

:::tip Como subir o preço com segurança
Aumente o valor a cada 3 projetos entregues com depoimento. Mantenha o preço antigo apenas para clientes que já estão com você. Se ninguém nunca recusa sua proposta, provavelmente seu preço está baixo.
:::

## Como se destacar

- **Apresente o raciocínio.** Mostre referências, alternativas e o porquê da escolha final. Isso justifica preço.
- **Entregue um sistema, não um arquivo.** Kit de marca no Canva + manual resumido permite que o cliente mantenha a qualidade sem você — e paradoxalmente faz ele voltar.
- **Mostre a marca aplicada.** Mockups de fachada, embalagem, uniforme e posts ajudam o cliente a "ver" o resultado.
- **Especialize-se.** "Designer de marcas para clínicas" é mais memorável e mais caro do que "designer".
- **Cumpra prazos com folga.** Pontualidade é raridade e vira indicação.

## Como escalar

1. **Padronize o processo:** briefing, moodboard, exploração, apresentação, ajustes, entrega — sempre na mesma ordem e com modelos prontos.
2. **Crie produtos internos:** biblioteca de mockups, modelos de manual, pastas organizadas.
3. **Transforme projetos em recorrência:** toda identidade entregue vira proposta de manutenção mensal.
4. **Convide parceiros:** um editor de vídeo e um desenvolvedor de sites permitem vender pacotes completos de lançamento.
5. **Contrate por tarefa:** quando a demanda passar do seu limite, delegue peças de aplicação e fique com direção criativa e atendimento.

## Primeiros sete dias

:::days
- Dia 1 | Escolha o segmento e crie um painel no Pinterest com 20 marcas de referência.
- Dia 2 | Estude tipografia e cor: monte 3 paletas e 3 pares de fontes para o segmento.
- Dia 3 | Crie a primeira marca fictícia no Figma: logotipo, paleta e tipografia.
- Dia 4 | Aplique a marca: 6 posts, capa de destaque e um cardápio ou tabela de preços.
- Dia 5 | Monte o estudo de caso no Behance e publique no Instagram.
- Dia 6 | Liste 15 empresas com sinais de orçamento e faça o diagnóstico de 5.
- Dia 7 | Crie 2 prévias personalizadas e envie as primeiras abordagens.
:::

## Erros que devem ser evitados

- **Copiar logotipos ou usar ícones e fontes sem licença.** Use recursos com licença comercial clara.
- **Começar sem briefing.** Sem objetivo definido, o cliente vai pedir alterações infinitas.
- **Rodadas de ajuste ilimitadas.** Defina duas rodadas no orçamento; ajustes extras são cobrados à parte.
- **Entregar sem receber.** Cobre entrada (50%) antes de começar e o restante antes dos arquivos finais em alta resolução.
- **Golpe do "concurso de logotipo" e do "trabalho de teste" extenso.** Prévia é uma amostra pequena e sua escolha — não um projeto completo de graça.
- **Mentir sobre experiência.** Projetos conceituais são legítimos quando identificados como tal.

## Exemplo prático

:::case Lara, 16 anos, e a clínica de fisioterapia
Lara estudou design por quatro semanas e criou três identidades para clínicas fictícias. Na Biblioteca de Anúncios, encontrou uma clínica de fisioterapia da sua cidade que fazia anúncios toda semana, mas usava cinco estilos diferentes de post.

Ela montou uma prévia com três posts redesenhados mantendo as fotos da clínica e enviou uma mensagem curta citando o problema. A dona respondeu dois dias depois. Com a mãe acompanhando a conversa e revisando a proposta, Lara ofereceu o pacote Essencial com valor ilustrativo de R$ 900, metade na entrada.

Entregou em 12 dias, pediu um depoimento em vídeo e, no fechamento, apresentou a manutenção mensal. A clínica aceitou um teste de três meses. O projeto virou o principal estudo de caso do portfólio — e a porta de entrada para outras duas clínicas indicadas.

**Por que funcionou:** segmento definido, cliente com orçamento comprovado, abordagem baseada em diagnóstico e uma oferta de recorrência no momento em que a confiança estava mais alta.
:::

> Design barato é custo. Design que faz uma empresa vender mais é investimento — e investimento se negocia de outro jeito.
`,Ek=`:::hook
Muita empresa boa ainda manda o cliente "chamar no direct" para saber preço, horário e endereço. Cada pergunta repetida é um cliente que pode desistir no caminho. Um site simples resolve isso — e quase ninguém na sua cidade oferece esse serviço de forma rápida e bem feita.
:::

## A oportunidade

Um site profissional funciona como um vendedor que nunca dorme: apresenta a empresa, responde dúvidas, mostra preços ou serviços, aparece no Google e leva o visitante para o WhatsApp ou para o agendamento. Muitas pequenas empresas dependem só do Instagram, que é ótimo para engajamento, mas ruim para ser encontrado em buscas e para organizar informação.

Os tipos de projeto mais pedidos:

- **Site institucional:** quem somos, serviços, depoimentos, localização e contato.
- **Landing page:** uma página única focada em uma ação (agendar, comprar, se inscrever).
- **Sites para restaurantes:** cardápio digital legível no celular, horário, delivery e reservas.
- **Sites para clínicas e prestadores de serviço:** especialidades, profissionais, convênios e agendamento.
- **Catálogos digitais:** vitrine de produtos com botão para pedir pelo WhatsApp.
- **Páginas de captação:** formulários para receber contatos de interessados (leads).

Por que alguém paga: porque o site **gera clientes e economiza tempo de atendimento**, e porque transmite credibilidade. O potencial de lucro está no projeto inicial e, principalmente, nos serviços contínuos: hospedagem gerenciada, atualizações mensais, novas páginas e melhorias.

:::info O que o cliente realmente compra
Para o dono do negócio, "site" é um meio. O que ele compra é: aparecer no Google, parar de responder a mesma pergunta 30 vezes por dia e passar confiança para quem ainda não o conhece. Fale desses resultados na proposta.
:::

## O que você precisa

### Habilidades
- **Estrutura de página:** o que vem primeiro, como guiar o visitante até a ação.
- **Escrita para web:** títulos claros, textos curtos, chamadas para ação.
- **Noções de design responsivo:** o site precisa funcionar bem no celular, onde está a maioria dos visitantes.
- **Configuração básica:** domínio, DNS, formulários, integração com WhatsApp e Google Maps.
- **SEO básico:** título da página, descrição, textos com as palavras que o cliente pesquisa.
- **Opcional (diferencial):** HTML, CSS e noções de código para personalizar além dos modelos.

### Equipamentos e recursos
Computador com navegador atualizado. Conta gratuita nas ferramentas abaixo. O domínio (endereço \`.com.br\`) e eventuais planos pagos são **contratados pelo cliente, no nome dele** — isso evita problemas e facilita a transferência.

## Ferramentas

:::tools
- [Framer](https://www.framer.com) | Construtor visual de sites com animações e ótima aparência, muito usado para landing pages. | Comece por um modelo, adapte cores e textos à marca do cliente e publique em um subdomínio gratuito para apresentar a demonstração.
- [Webflow](https://webflow.com) | Construtor profissional com controle fino de layout e CMS (gerenciador de conteúdo). | Ideal para sites institucionais com blog ou catálogo; use as "Collections" para páginas que o cliente vai atualizar.
- [WordPress](https://wordpress.org) | Plataforma mais usada do mundo para sites, com milhares de temas e plugins. | Boa opção quando o cliente já tem hospedagem ou precisa de muitos recursos prontos; mantenha poucos plugins e todos atualizados.
- [Lovable](https://lovable.dev) | Ferramenta que gera aplicações e sites a partir de descrições em linguagem natural, com código editável. | Use para prototipar rapidamente; revise o resultado, ajuste textos e teste no celular antes de mostrar ao cliente.
- [GitHub](https://github.com) | Hospedagem de código e controle de versões. | Guarde o código dos projetos feitos à mão ou exportados, com histórico de alterações.
- [Vercel](https://vercel.com) | Publicação de sites a partir do código, com HTTPS automático. | Conecte o repositório do GitHub e cada atualização vai ao ar automaticamente; o domínio do cliente pode ser apontado para lá.
- [Google Business Profile](https://www.google.com/business/) | Perfil da empresa no Google Maps e na busca. | Sempre inclua o link do site no perfil do cliente — é uma das formas mais simples de gerar visitas.
- [PageSpeed Insights](https://pagespeed.web.dev) | Ferramenta do Google que mede a velocidade e a qualidade técnica de uma página. | Rode antes e depois do seu trabalho; a melhora vira argumento de venda.
:::

:::tip Qual ferramenta escolher
Comece com **uma** plataforma visual (Framer ou Webflow) e faça cinco sites nela. Trocar de ferramenta a cada projeto impede que você fique rápido — e velocidade é margem de lucro.
:::

## Como conseguir clientes

### Onde estão as empresas sem site adequado
- **Google Maps:** pesquise "restaurante", "clínica", "oficina", "salão" na sua cidade. Abra os perfis e veja quais **não têm site** ou têm link quebrado/desatualizado.
- **Instagram:** perfis com bio "pedidos no direct" e link para um WhatsApp simples são candidatos fortes.
- **Sites antigos:** rode o PageSpeed Insights; nota baixa no celular é um ótimo ponto de conversa.

### Monte uma demonstração antes de abordar
A técnica mais eficiente deste capítulo: **crie a página inicial do site com a marca e as fotos públicas da empresa** e publique em um endereço de demonstração. Quando o dono vê o próprio negócio em um site bonito, a conversa muda de "preciso pensar" para "quanto custa".

:::warn Cuidado com imagens e marca
Use a demonstração apenas para apresentar a proposta àquela empresa, não publique em portfólio sem autorização e tire do ar se não houver contratação.
:::

:::msg WhatsApp Abordagem com demonstração
Oi, [nome], tudo bem? Sou [seu nome], faço sites para [segmento] aqui de [cidade]. Vi que a [empresa] ainda não tem site no Google e montei uma prévia de como ele poderia ficar, com o cardápio e o botão de pedido: [link]. Posso te explicar em 2 minutos como funcionaria?
:::

## Execução passo a passo

:::steps
- Aprenda uma plataforma | Faça os tutoriais oficiais do Framer ou do Webflow e reproduza 2 sites de referência para treinar.
- Crie 3 sites de portfólio | Um restaurante, uma clínica e um prestador de serviço (marcas fictícias). Foque em velocidade, celular e botão de contato.
- Monte seu processo | Briefing → estrutura (mapa do site) → textos → design → desenvolvimento → testes → publicação → treinamento do cliente.
- Liste 30 empresas | Use o Google Maps e anote: tem site? funciona no celular? tem botão de WhatsApp? aparece no Google?
- Faça 5 demonstrações | Página inicial com a marca real, publicada em subdomínio gratuito.
- Apresente a proposta | Mostre o "antes e depois", explique os benefícios e os pacotes.
- Feche com entrada | Contrato simples, 50% de entrada, cronograma com datas.
- Colete o material | Logotipo, fotos, textos, endereço, horários e acesso ao domínio.
- Desenvolva e teste | Teste em celulares diferentes, links, formulários e velocidade.
- Publique e entregue | Aponte o domínio, conecte ao Google Business Profile e grave um vídeo curto ensinando o cliente a editar textos e fotos.
:::

### Entrega e transferência de acessos
Deixe claro no contrato **quem fica responsável pela manutenção**. Existem dois caminhos:

:::table Duas formas de entregar
| | Cliente assume a manutenção | Você mantém (plano mensal) |
|---|---|---|
| Contas (domínio, plataforma) | No nome e e-mail do cliente desde o início | No nome do cliente, com você como colaborador |
| O que você entrega | Acesso de proprietário, vídeo-tutorial e documento com senhas guardadas em local seguro | Atualizações, backups, pequenas mudanças e relatório mensal |
| Depois da entrega | Suporte por 15 a 30 dias, depois sob orçamento | Contrato mensal com escopo definido |
:::

:::pro Nunca registre o domínio no seu nome
Mesmo que o cliente peça. O domínio é patrimônio da empresa; se estiver no seu nome, qualquer desentendimento futuro vira um problema sério para os dois lados.
:::

## Como cobrar

:::price
- Landing page | Uma página com seções de apresentação, serviços, depoimentos, mapa e botão de WhatsApp. | R$ 700 – 1.500
- Site institucional | Até 5 páginas, formulário de contato, SEO básico, integração com Google Maps e treinamento. | R$ 1.800 – 4.000 | Mais vendido
- Plano de manutenção | Atualizações mensais, backup, monitoramento e até 2 horas de ajustes. | R$ 150 – 400/mês
:::

:::chart R$ Exemplo hipotético: receita de um mês com recorrência
- 1 site institucional novo | 2400 | R$ 2.400
- 4 clientes em manutenção | 1000 | R$ 1.000
- Ajustes avulsos | 300 | R$ 300
> Ilustração de como a manutenção cria uma base fixa. Valores não comprovados de mercado — pesquise preços locais e ajuste à sua experiência.
:::

## Como se destacar

- **Velocidade e celular em primeiro lugar.** Mostre a nota do PageSpeed antes e depois.
- **Textos prontos para vender.** A maioria dos clientes não sabe escrever para o site — entregue os textos escritos é um diferencial enorme.
- **Botão de ação visível em todas as telas** (WhatsApp, agendar, pedir).
- **Treinamento gravado.** Um vídeo de 5 minutos ensinando a trocar preço e foto reduz suporte e aumenta satisfação.
- **Relatório de lançamento:** o que foi feito, links, acessos e próximos passos recomendados.

## Como escalar

1. **Crie modelos por segmento** (restaurante, clínica, salão) que você adapta em poucos dias.
2. **Venda recorrência** em todo projeto: manutenção, novas páginas, campanhas sazonais.
3. **Faça parceria com designers e social media**, que recebem pedidos de site e não fazem.
4. **Suba para projetos maiores**: catálogos, áreas de agendamento, integrações com automações (capítulo 08).
5. **Monte uma pequena equipe**: você cuida de vendas e arquitetura; outra pessoa executa a montagem.

## Primeiros sete dias

:::days
- Dia 1 | Escolha Framer ou Webflow e conclua o tutorial inicial oficial.
- Dia 2 | Reproduza uma landing page de referência do zero.
- Dia 3 | Crie o site fictício de um restaurante, com cardápio e botão de pedido.
- Dia 4 | Crie o site fictício de uma clínica; publique os dois e meça no PageSpeed.
- Dia 5 | Monte o documento de briefing e a proposta com os três pacotes.
- Dia 6 | Liste 20 empresas sem site no Google Maps e escolha 3.
- Dia 7 | Faça uma demonstração para a melhor delas e envie a abordagem.
:::

## Erros que devem ser evitados

- **Prometer "primeira página do Google".** Ninguém controla isso; prometa boas práticas de SEO, não posição.
- **Usar fotos e fontes sem licença** ou imagens tiradas do Google.
- **Deixar contas e domínio no seu nome.**
- **Escopo aberto** ("faz um site aí"). Defina número de páginas, funcionalidades e rodadas de ajuste.
- **Não testar no celular**, onde a maior parte das visitas acontece.
- **Coletar dados sem cuidado:** formulários devem informar como os dados serão usados; veja a LGPD no capítulo de automações.

## Exemplo prático

:::case Davi, 17 anos, e a hamburgueria sem site
Davi aprendeu Framer em duas semanas e criou três sites fictícios. No Google Maps, encontrou uma hamburgueria com nota alta, muitas avaliações e nenhum site — os clientes perguntavam o cardápio nos comentários.

Ele montou uma página de demonstração com o cardápio legível no celular, o horário e um botão "Pedir no WhatsApp", e enviou o link para o dono. Na conversa, com o pai acompanhando, apresentou a landing page por um valor ilustrativo de R$ 1.100 e a manutenção por R$ 180 por mês para atualizar preços e promoções.

O domínio foi registrado no CNPJ da hamburgueria. Davi entregou em 10 dias com um vídeo-tutorial e conectou o site ao Google Business Profile. Três meses depois, a hamburgueria pediu uma página de promoções semanais — trabalho extra dentro do plano.

**Por que funcionou:** a demonstração eliminou a dúvida, o problema era visível nos próprios comentários do cliente e a manutenção transformou um projeto em renda recorrente.
:::

> Um site não é um cartão de visitas. É o atendente mais paciente que a empresa vai ter.
`,Ak=`:::hook
Todo dono de negócio já ouviu que precisa postar vídeo. Quase nenhum tem tempo, paciência ou técnica para editar. Quem domina corte, ritmo e legenda vira uma peça fixa no marketing de várias empresas ao mesmo tempo.
:::

## A oportunidade

Vídeo curto (Reels, TikTok, Shorts) é a forma de conteúdo que mais aparece para pessoas que ainda não seguem uma empresa. O problema: gravar já dá trabalho; editar bem — cortar silêncios, criar um gancho, inserir legenda dinâmica, escolher a música certa e manter o ritmo — exige tempo e prática que o empresário não tem.

O modelo de negócio é simples: **o cliente grava (ou envia o material bruto), você transforma em vídeos prontos para publicar**. Quem contrata:

- **Profissionais liberais:** dentistas, nutricionistas, advogados, corretores, personal trainers.
- **Criadores de conteúdo e professores** que gravam aulas longas e querem cortes.
- **Lojas e restaurantes** que precisam mostrar produtos e bastidores toda semana.
- **Empresas de serviços** que querem depoimentos e vídeos institucionais curtos.

O potencial de lucro está na **recorrência**: ninguém precisa de um vídeo; precisam de vídeos toda semana. Um pacote mensal com 8 a 12 vídeos cria renda previsível.

## O que você precisa

### Habilidades
- **Corte e ritmo:** remover pausas, repetições e "éééé", manter a energia.
- **Ganchos visuais:** os primeiros 1 a 3 segundos decidem se a pessoa continua.
- **Legendas dinâmicas:** grandes, legíveis, com palavra-chave em destaque — muita gente assiste sem som.
- **Retenção:** mudanças de enquadramento (zoom), inserção de imagens de apoio (B-roll), textos na tela.
- **Áudio:** volume equilibrado, redução de ruído, música sem abafar a voz.
- **Formatos e segurança da tela:** vertical 9:16, sem texto escondido sob a interface do app.

### Equipamentos
Dá para começar com o **celular**. Um computador acelera muito o trabalho com volume maior. Fones de ouvido são essenciais para checar áudio.

## Ferramentas

:::tools
- [CapCut](https://www.capcut.com) | Editor de vídeo para celular e computador, com legendas automáticas, modelos e efeitos. | Use a legenda automática como base, revise palavra por palavra e aplique um estilo fixo para cada cliente (fonte, cor e posição).
- [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve) | Editor profissional gratuito para computador, com correção de cor e áudio avançados. | Indicado quando você evoluir para vídeos institucionais e precisar de controle fino de cor e som.
- [Canva](https://www.canva.com) | Capas, vinhetas, chamadas e modelos de texto para os vídeos. | Crie uma capa padrão por cliente para o perfil ficar organizado.
- [YouTube Studio](https://studio.youtube.com) | Painel de criadores com métricas de retenção. | Estude o gráfico de retenção dos seus vídeos de teste para entender onde as pessoas desistem.
- [Pixabay](https://pixabay.com) | Banco de imagens, vídeos e músicas com licença gratuita. | Use para B-roll e trilhas; confira a licença de cada item antes de usar em material comercial.
:::

:::info Legendas com IA
O CapCut e outros editores geram legendas automaticamente com reconhecimento de voz. Elas economizam muito tempo, mas erram nomes, termos técnicos e gírias. **Revisar a legenda é parte do serviço** — erro de português em vídeo de empresa custa caro.
:::

## Como conseguir clientes

- **Procure quem já grava e posta mal:** perfis com vídeos sem legenda, cortes longos, áudio baixo. Eles já entenderam que precisam de vídeo — falta qualidade.
- **Profissionais com agenda cheia** (dentistas, advogados, corretores) valorizam terceirizar.
- **Ofereça uma "reedição" gratuita de um vídeo antigo:** pegue um vídeo já publicado, reedite com gancho e legenda e mostre a diferença lado a lado.

:::msg Instagram Abordagem com reedição
Oi, [nome]! Sou [seu nome], edito vídeos curtos para [segmento]. Peguei seu Reel sobre [tema] e fiz uma versão com gancho nos primeiros segundos e legenda dinâmica — muita gente assiste sem som. Quer ver como ficou? Se gostar, te explico como funciona um pacote mensal.
:::

:::tip Feche com amostra, venda com pacote
A reedição gratuita é uma amostra única. Depois dela, ofereça diretamente um **teste de um mês** com preço fechado — não fique fazendo vídeos avulsos de graça para "mostrar serviço".
:::

## Execução passo a passo

:::steps
- Estude 30 vídeos que viralizaram no nicho | Anote: o que acontece nos 3 primeiros segundos, a duração, o estilo de legenda, quantos cortes por minuto.
- Treine com material próprio ou livre | Grave você mesmo falando por 2 minutos e edite em 3 estilos diferentes.
- Monte 6 vídeos de portfólio | Reedite vídeos de domínio público ou grave com amigos/família. Mostre antes e depois.
- Crie seu padrão de entrega | Checklist: gancho, cortes, legenda revisada, áudio, música, capa, formato 9:16, nome do arquivo.
- Liste 30 perfis | Profissionais e empresas que postam vídeos com qualidade baixa.
- Faça 5 reedições | Escolha os 5 perfis mais promissores e reedite um vídeo de cada.
- Aborde e ofereça o teste | Mensagem curta com a reedição e o pacote de teste de um mês.
- Organize o fluxo de material | Pasta compartilhada (Google Drive) com subpastas "Bruto" e "Pronto"; prazos combinados.
- Entregue com consistência | Sempre no mesmo dia da semana, com legenda sugerida para a publicação.
- Mostre resultados no fim do mês | Visualizações e retenção antes e depois — o argumento para renovar.
:::

:::flow
- Cliente grava
- Envia na pasta "Bruto"
- Você edita em 48h
- Revisão (1 rodada)
- Entrega na pasta "Pronto"
- Cliente publica
:::

## Como cobrar

Cobre por **pacote mensal**, com número de vídeos, duração máxima e prazo de entrega definidos.

:::price
- Teste (1 mês) | 4 vídeos de até 60 s, legenda dinâmica e 1 rodada de ajustes. | R$ 250 – 450
- Mensal padrão | 8 vídeos de até 60 s, capas, legenda revisada e sugestão de texto para a publicação. | R$ 600 – 1.100/mês | Mais vendido
- Mensal completo | 12 vídeos + cortes de um vídeo longo + roteiro de ganchos. | R$ 1.000 – 1.800/mês
:::

:::chart R$ Simulação hipotética: três clientes no pacote padrão
- Cliente A | 800 | R$ 800
- Cliente B | 800 | R$ 800
- Cliente C (teste) | 350 | R$ 350
- Total mensal | 1950 | R$ 1.950
> Exemplo ilustrativo, não média de mercado. Considere o tempo: 8 vídeos por cliente podem exigir de 6 a 12 horas por semana no total, dependendo da complexidade.
:::

## Como se destacar

- **Especialize-se em um nicho** e aprenda o vocabulário (ex.: vídeos para nutricionistas).
- **Entregue a estratégia junto:** sugira ganchos e temas para o cliente gravar no próximo mês.
- **Estilo próprio, consistente por cliente:** a pessoa reconhece o perfil pela legenda e pela capa.
- **Prazos curtos e confiáveis:** entregar sempre no dia combinado vale mais que efeito bonito.
- **Relatório mensal simples:** três números (visualizações, retenção, seguidores) e uma recomendação.

## Como escalar

1. **Crie predefinições (presets):** estilos de legenda, transições e capas salvos por cliente.
2. **Ofereça roteiro e captação:** com o tempo, ajude o cliente a gravar melhor — o vídeo melhora e o pacote fica mais caro.
3. **Treine um editor assistente** para cortes brutos; você faz o acabamento e o atendimento.
4. **Monte uma esteira:** pastas padronizadas, checklist de qualidade e calendário de entregas.
5. **Expanda para cortes de vídeos longos** (podcasts, aulas, lives), que geram muitos vídeos por gravação.

## Primeiros sete dias

:::days
- Dia 1 | Assista e analise 30 vídeos do nicho escolhido; anote os padrões de gancho.
- Dia 2 | Aprenda os atalhos do CapCut: cortar, legendar, ajustar áudio, exportar 9:16.
- Dia 3 | Grave e edite 3 vídeos de treino em estilos diferentes.
- Dia 4 | Crie 3 vídeos de portfólio com antes e depois.
- Dia 5 | Monte seu checklist de entrega e os pacotes de preço.
- Dia 6 | Liste 20 perfis com vídeos de baixa qualidade e reedite 2 vídeos.
- Dia 7 | Envie as abordagens com as reedições e ofereça o mês de teste.
:::

## Erros que devem ser evitados

- **Usar músicas protegidas** em vídeos comerciais. Prefira a biblioteca comercial da própria plataforma ou bancos com licença clara.
- **Legenda sem revisão**, com erros de português ou de nome.
- **Aceitar "faz uns vídeos aí"** sem quantidade, prazo e duração definidos.
- **Fazer vídeos avulsos de graça** como "teste" indefinidamente.
- **Prometer viralização.** Você melhora a qualidade e a retenção; alcance depende de muitos fatores.
- **Perder material do cliente.** Organize pastas e mantenha backup até o fim do mês.

## Exemplo prático

:::case Gabriel, 15 anos, e a nutricionista
Gabriel editava vídeos de jogos por diversão. Decidiu aplicar a técnica em conteúdo profissional e escolheu o nicho de saúde. Encontrou uma nutricionista que postava vídeos longos, sem legenda, com 300 visualizações em média.

Ele reeditou um vídeo de 3 minutos em um de 45 segundos com gancho ("3 erros no café da manhã que você comete todo dia"), legenda dinâmica e cortes rápidos, e enviou com uma mensagem curta. Ela aceitou um mês de teste com 4 vídeos, valor ilustrativo de R$ 350, com a mãe de Gabriel acompanhando o combinado e recebendo o pagamento.

No fim do mês, Gabriel mandou um resumo: visualizações médias maiores e mais seguidores novos. Ela migrou para o pacote de 8 vídeos e indicou uma colega de consultório.

**Por que funcionou:** prova visual imediata (antes e depois), oferta de baixo risco e um relatório que transformou trabalho em resultado percebido.
:::

> Quem edita bem não vende vídeos. Vende atenção — e atenção é o recurso mais disputado da internet.
`,qk=`:::hook
Uma empresa que anuncia precisa testar dezenas de variações para descobrir qual imagem e qual frase vendem. Antes, isso exigia uma equipe. Hoje, com IA e direção criativa, uma pessoa organizada consegue entregar em dias o que antes levava semanas.
:::

## A oportunidade

Anúncios on-line funcionam por teste: a empresa publica várias versões, a plataforma mostra para o público e as melhores ganham mais orçamento. Por isso, quem anuncia precisa de **volume de criativos com qualidade** — e é aí que a inteligência artificial muda o jogo.

O serviço é uma "agência enxuta" de criativos:

- **Criativos para anúncios** (imagens e vídeos curtos para Instagram, Facebook, TikTok, YouTube).
- **Imagens de produtos** em cenários diferentes (com fotos reais do produto como base).
- **Banners** para sites e marketplaces.
- **Campanhas sazonais:** Dia das Mães, Black Friday, Natal, volta às aulas.
- **Conceitos visuais:** direções criativas para uma campanha nova.
- **Variações de anúncios:** mesma oferta com ganchos, fundos e chamadas diferentes.
- **Roteiros publicitários** para vídeos curtos.

Por que alguém paga: porque criativo cansa rápido (o público para de reagir) e precisa ser renovado com frequência. O potencial de lucro está nos **pacotes mensais de renovação** e no aumento de preço quando você mostra que seus criativos performam.

:::warn IA acelera, direção criativa decide
Qualquer pessoa gera uma imagem. Poucas sabem **qual** imagem gerar, para qual público, com qual mensagem, e quando uma imagem gerada parece falsa demais para vender. O seu valor está na estratégia, na curadoria e no acabamento — não no botão de gerar.
:::

## O que você precisa

### Habilidades
- **Fundamentos de anúncio:** oferta, público, gancho, prova, chamada para ação (CTA).
- **Copywriting curto:** títulos de até 7 palavras, benefícios concretos.
- **Escrita de prompts** detalhados (assunto, estilo, luz, enquadramento, cores da marca).
- **Edição de imagem** para corrigir defeitos de IA (texto deformado, mãos, objetos estranhos).
- **Leitura de métricas básicas** quando o cliente compartilhar: cliques, custo por resultado.

### Equipamentos e custos
Computador recomendado. Muitas ferramentas têm planos gratuitos limitados; planos pagos custam algumas dezenas de reais por mês cada — **comece com o gratuito e só assine quando houver cliente pagando**.

## Ferramentas

:::tools
- [ChatGPT](https://chatgpt.com) | Assistente de IA para ideias, roteiros, títulos, variações de texto e também geração de imagens. | Peça 20 ganchos para o mesmo produto, escolha os 5 melhores e reescreva com a sua linguagem; descreva público e tom da marca no início da conversa.
- [Claude](https://claude.ai) | Assistente de IA forte em escrita, análise de briefing e organização de campanhas. | Cole o briefing do cliente e peça uma matriz de conceitos (público × dor × gancho × CTA) para planejar as variações.
- [Adobe Firefly](https://firefly.adobe.com) | Geração e edição de imagens por texto, integrada às ferramentas Adobe; a Adobe o apresenta como voltado a uso comercial. | Use para fundos, cenários e expansões de imagem ("preenchimento generativo") ao redor da foto real do produto.
- [Canva](https://www.canva.com) | Montagem final dos criativos, redimensionamento e recursos de IA (Magic Studio). | Monte o layout com a identidade do cliente e gere os formatos 1:1, 4:5 e 9:16 a partir da mesma peça.
- [CapCut](https://www.capcut.com) | Edição de vídeos curtos para anúncios. | Transforme os roteiros em vídeos de 10 a 20 segundos com gancho no primeiro segundo.
- [Biblioteca de Anúncios da Meta](https://www.facebook.com/ads/library) | Consulta pública dos anúncios ativos no Facebook e Instagram. | Pesquise concorrentes do cliente para entender padrões de oferta e encontrar espaço para se diferenciar.
- [TikTok Creative Center](https://ads.tiktok.com/business/creativecenter) | Referências de anúncios, tendências e músicas comerciais do TikTok. | Consulte antes de escrever roteiros para entender formatos que estão funcionando.
:::

## Como conseguir clientes

- **Empresas que já anunciam** (Biblioteca de Anúncios) mas usam sempre o mesmo criativo há semanas — sinal de que falta produção.
- **Lojas on-line pequenas** com fotos de produto simples em fundo branco.
- **Gestores de tráfego e agências pequenas**: eles têm clientes e muitas vezes não têm quem produza criativos. Um parceiro fixo é valioso.

:::msg WhatsApp Abordagem para gestores de tráfego
Oi, [nome]! Sou [seu nome] e produzo criativos para anúncios (imagem e vídeo curto) com entrega em até 72 horas. Vi que você atende [segmento]. Posso te mandar 3 variações de exemplo para um dos seus clientes, sem compromisso, pra você avaliar a qualidade?
:::

:::msg Instagram Abordagem direta para lojas
Oi! Sou [seu nome], crio criativos para anúncios de lojas on-line. Vi que o anúncio de vocês com [produto] está no ar há algumas semanas — criei 2 versões novas com fundos e chamadas diferentes para vocês testarem. Quer ver?
:::

## Execução passo a passo

:::steps
- Aprenda a estrutura de um anúncio | Estude 50 anúncios na Biblioteca da Meta e no TikTok Creative Center. Classifique por tipo: problema/solução, depoimento, antes/depois, oferta, demonstração.
- Monte sua matriz de variações | Para um produto: 3 públicos × 3 ganchos × 2 visuais = 18 combinações. Escolha as 6 melhores.
- Domine o fluxo produto real + IA | Fotografe ou recorte o produto real, gere cenários com IA ao redor dele e finalize no Canva — o produto nunca deve ser "inventado".
- Crie um portfólio de 3 campanhas | Escolha 3 produtos reais que você tem em casa ou marcas fictícias e produza 6 criativos + 1 roteiro para cada.
- Defina o controle de qualidade | Checklist: texto legível, sem erros, produto fiel ao real, sem mãos/objetos deformados, marca correta, formatos certos.
- Prospecte 20 empresas e 10 gestores | Use a Biblioteca de Anúncios e o Instagram.
- Envie amostras curtas | No máximo 2 ou 3 peças por abordagem.
- Venda o pacote mensal | Com quantidade de criativos, formatos e prazo definidos.
- Entregue organizado | Pasta com nomes padronizados (ex.: \`produto_gancho-dor_4x5_v1\`) para o cliente saber o que está testando.
- Peça os resultados | Quais criativos performaram melhor? Use essa informação para a próxima rodada.
:::

:::table Exemplo de matriz de variações (tênis de corrida)
| Público | Gancho | Visual | CTA |
|---|---|---|---|
| Iniciantes | "Comece a correr sem dor no joelho" | Pessoa correndo na rua ao amanhecer | Ver modelos |
| Corredores de prova | "Leveza para baixar seu tempo" | Close no solado e no cronômetro | Comprar agora |
| Quem caminha | "Conforto do primeiro ao décimo quilômetro" | Parque, luz suave, cores da marca | Conhecer |
:::

## Como cobrar

:::price
- Pacote de teste | 6 criativos estáticos em 3 formatos + 2 roteiros curtos. | R$ 300 – 600
- Mensal | 16 criativos (estáticos e vídeos curtos), renovação quinzenal e relatório de variações. | R$ 1.000 – 2.200/mês | Mais vendido
- Campanha sazonal | Conceito + 20 peças para uma data (Black Friday, Dia das Mães). | R$ 800 – 2.000
:::

:::chart R$ Cálculo hipotético de custo e margem do pacote mensal
- Preço do pacote | 1500 | R$ 1.500
- Assinaturas de ferramentas | 120 | R$ 120
- Margem antes de impostos | 1380 | R$ 1.380
> Exemplo ilustrativo para mostrar como considerar custos de ferramentas. Os valores das assinaturas variam por plano e câmbio; confira os preços atuais nos sites oficiais.
:::

## Como se destacar

- **Comece pela estratégia:** entregue junto um documento de uma página explicando o conceito de cada variação.
- **Produto real sempre:** clientes e consumidores percebem quando a imagem "vende" algo que não existe — isso gera reclamação.
- **Organização de teste:** nomes de arquivos e versões claras para o cliente comparar.
- **Velocidade com qualidade:** prazos de 48 a 72 horas são um argumento forte.
- **Aprenda com os números:** cada rodada melhora quando você sabe o que funcionou.

## Como escalar

1. **Bibliotecas de prompts e modelos por segmento** (moda, alimentação, saúde, serviços).
2. **Parcerias fixas com gestores de tráfego**, que trazem vários clientes.
3. **Equipe enxuta:** um assistente para recortes, redimensionamento e organização; você na direção criativa.
4. **Produtos complementares:** roteiros, vídeos UGC (com criadores reais, com autorização) e landing pages.
5. **Posicione-se como "estúdio de criativos"** com processo, prazos e portfólio por resultado.

## Primeiros sete dias

:::days
- Dia 1 | Analise 50 anúncios e classifique por tipo de gancho.
- Dia 2 | Pratique prompts: gere cenários para 3 produtos reais e compare estilos.
- Dia 3 | Monte a primeira campanha de portfólio (6 criativos + 1 roteiro).
- Dia 4 | Crie mais duas campanhas e o checklist de qualidade.
- Dia 5 | Defina pacotes, prazos e a forma de entrega (pastas e nomes).
- Dia 6 | Liste 20 empresas anunciantes e 10 gestores de tráfego.
- Dia 7 | Envie 10 abordagens com amostras curtas.
:::

## Erros que devem ser evitados

- **Gerar produtos que não existem** ou alterar características reais (cor, tamanho, resultado). Isso é publicidade enganosa.
- **Usar rostos de pessoas reais, famosos ou marcas de terceiros** sem autorização.
- **Ignorar regras de publicidade:** a autorregulação publicitária (CONAR) atualizou em 2026 o guia de publicidade por influenciadores com orientações de transparência para conteúdos criados com IA — sempre siga as políticas de anúncios da plataforma e as orientações do cliente.
- **Entregar sem revisar** textos gerados pela IA (erros, promessas exageradas, dados inventados).
- **Prometer resultado de vendas.** Você entrega criativos e estratégia; o desempenho depende de oferta, público e orçamento.
- **Pagar várias assinaturas antes do primeiro cliente.**

## Exemplo prático

:::case Júlia, 17 anos, e a parceria com um gestor de tráfego
Júlia montou três campanhas de portfólio usando produtos da própria casa (um perfume, um tênis e uma garrafa térmica), fotografados com o celular e colocados em cenários gerados com IA.

Em vez de buscar lojas, abordou gestores de tráfego da sua cidade. Um deles atendia oito lojas e reclamava da falta de criativos novos. Ela enviou 3 variações para uma loja de roupas desse gestor; duas foram aprovadas para teste.

O gestor contratou um pacote mensal de 16 criativos (valor ilustrativo de R$ 1.200), formalizado com a participação do responsável de Júlia, que recebia os pagamentos. Em dois meses, ele passou a enviar briefings de outras lojas.

**Por que funcionou:** ela encontrou um cliente que multiplica clientes, mostrou qualidade com amostras reais e manteve o produto verdadeiro no centro de cada criativo.
:::

> A IA faz mil imagens por dia. O mercado paga por quem sabe qual delas vale a pena mostrar.
`,Tk=`:::hook
Na sua rua existe uma padaria, um salão, uma oficina e uma pet shop. Quase todos têm Instagram, poucos postam com frequência e quase nenhum responde bem às avaliações do Google. Você não precisa de clientes do outro lado do país: os primeiros estão a algumas quadras de você.
:::

## A oportunidade

Pequenos negócios locais vivem de quem passa na porta e de quem pesquisa "perto de mim". Eles sabem que precisam estar nas redes, mas o dono está ocupado atendendo, cozinhando, cortando cabelo. O resultado: perfis abandonados, fotos escuras, horários desatualizados no Google e avaliações sem resposta.

O serviço de marketing local junta tarefas simples, mas constantes:

- **Gestão de redes sociais:** calendário, criação e publicação de posts, stories e Reels.
- **Google Business Profile:** horários, fotos, produtos, publicações e respostas às avaliações.
- **Campanhas promocionais:** datas comemorativas, combos, lançamentos, inauguração.
- **Fotos e vídeos simples** com o celular, no próprio estabelecimento.
- **Catálogo e cardápio digitais** e atualização de preços.
- **Respostas e organização do atendimento** (mensagens prontas, etiquetas no WhatsApp Business).

Por que alguém paga: porque é trabalho contínuo que o dono não consegue fazer e que traz cliente para dentro da loja. O potencial de lucro está na **recorrência mensal** e na proximidade: quem vê o seu trabalho na vitrine do vizinho indica você.

:::info A vantagem de ser local
Você pode ir até o estabelecimento, fotografar, conversar com o dono e entender o público. Isso cria confiança que um profissional remoto raramente consegue — e permite cobrar por presença.
:::

## O que você precisa

### Habilidades
- **Planejamento de conteúdo:** calendário mensal com temas fixos (produto, bastidor, cliente, promoção, dica).
- **Fotografia com celular:** luz natural, enquadramento, limpeza do fundo.
- **Escrita de legendas** com chamada para ação local ("Passe aqui", "Peça pelo WhatsApp").
- **Noções de atendimento** e de reputação on-line (como responder elogios e críticas).
- **Organização:** aprovações, prazos e relatório simples.

### Equipamentos
Um **celular com boa câmera** já resolve. Um tripé simples e um rebatedor (até uma cartolina branca) ajudam muito. Computador é opcional.

## Ferramentas

:::tools
- [Meta Business Suite](https://business.facebook.com) | Painel gratuito da Meta para gerenciar Instagram e Facebook da empresa: agendar posts, ver mensagens e métricas. | Peça para o dono adicionar você como colaborador da página (nunca peça a senha) e agende as publicações da semana de uma vez.
- [Google Business Profile](https://www.google.com/business/) | Perfil da empresa no Google Maps e na Busca. | Atualize horários, categorias, fotos e produtos; publique novidades e responda a todas as avaliações com educação.
- [Canva](https://www.canva.com) | Criação de posts, stories, cardápios e materiais impressos. | Monte um "kit da marca" com cores, fontes e logotipo do cliente e modelos reutilizáveis para cada tipo de post.
- [CapCut](https://www.capcut.com) | Edição rápida de vídeos verticais. | Grave bastidores no local e edite Reels de 15 a 30 segundos com legenda.
- [WhatsApp Business](https://business.whatsapp.com) | Versão do WhatsApp para empresas, com catálogo, mensagens automáticas e etiquetas. | Configure mensagem de ausência, respostas rápidas e o catálogo de produtos do cliente.
:::

## Como conseguir clientes

### Prospecção presencial
Ande pelo bairro ou centro comercial e anote 20 estabelecimentos. No Google Maps e no Instagram, observe: o último post é antigo? As fotos são ruins? Avaliações sem resposta? Horário errado?

### Diagnóstico gratuito em uma folha
Leve (ou envie) uma página com três observações e três sugestões concretas. É simples, útil e mostra que você olhou o negócio de verdade.

:::table Diagnóstico rápido (modelo)
| Ponto analisado | Situação atual | Sugestão |
|---|---|---|
| Google Maps | Horário de domingo desatualizado, 12 avaliações sem resposta | Corrigir horário e responder às avaliações |
| Instagram | Último post há 5 semanas | 3 posts por semana + stories diários |
| Fotos | Escuras e sem padrão | Sessão de fotos no local com luz natural |
:::

:::msg Presencial Roteiro curto para conversar com o dono
Oi, tudo bem? Sou [seu nome], moro aqui no bairro e ajudo comércios da região com Instagram e Google Maps. Dei uma olhada no perfil de vocês e anotei três coisas simples que podem trazer mais gente pra loja. Posso te deixar esse papel e, se fizer sentido, a gente conversa outro dia com calma?
:::

:::msg WhatsApp Mensagem após a visita
Oi, [nome]! Aqui é o(a) [seu nome], que passou aí hoje. Como combinamos, segue o diagnóstico com as três sugestões. Se quiser, faço um teste de um mês: 12 posts, atualização do Google e respostas às avaliações. Te mando os valores?
:::

:::tip Leve um adulto nas primeiras reuniões
Para menores de idade, ir acompanhado de um responsável às conversas comerciais passa segurança para o cliente e para você — e facilita a formalização do combinado (veja o capítulo especial).
:::

## Execução passo a passo

:::steps
- Escolha um segmento | Restaurantes, salões, pet shops ou academias. Estude 10 perfis de referência desse segmento em outras cidades.
- Monte modelos de post | Crie 8 modelos no Canva: promoção, produto, bastidor, depoimento, dica, horário, data comemorativa e "você sabia?".
- Crie um portfólio demonstrativo | Faça um feed de 9 posts para um negócio fictício ou de um familiar.
- Prospecte 20 negócios | Visita e/ou mensagem com o diagnóstico de uma folha.
- Feche o mês de teste | Escopo claro: número de posts, stories, Google e respostas.
- Faça o onboarding | Acesso como colaborador no Meta Business Suite e como gerente no Google Business Profile; colete logotipo, cardápio e preços.
- Sessão de fotos no local | Uma manhã por mês, com luz natural, para gerar o banco de imagens do mês.
- Monte o calendário e aprove | Envie a programação semanal para aprovação até sexta-feira.
- Publique e responda | Agende os posts, atualize o Google e responda às avaliações em até 48 horas.
- Relatório mensal | Alcance, seguidores, visualizações do perfil no Google, ligações e rotas solicitadas.
:::

:::flow
- Diagnóstico
- Mês de teste
- Fotos no local
- Calendário aprovado
- Publicações e Google
- Relatório e renovação
:::

## Como cobrar

:::price
- Google em dia | Atualização completa do perfil, 10 fotos novas e respostas às avaliações por um mês. | R$ 200 – 400/mês
- Social local | 12 posts, stories 3 vezes por semana, Google atualizado e relatório mensal. | R$ 500 – 1.000/mês | Mais vendido
- Local completo | Social local + 4 Reels, sessão de fotos mensal e campanha para uma data. | R$ 900 – 1.600/mês
:::

:::chart R$ Simulação hipotética: carteira de clientes do bairro
- Padaria (Social local) | 700 | R$ 700
- Salão (Social local) | 650 | R$ 650
- Pet shop (Google em dia) | 300 | R$ 300
- Total mensal | 1650 | R$ 1.650
> Valores ilustrativos, não média de mercado. Preços locais variam bastante conforme a cidade; pesquise o que profissionais da sua região cobram.
:::

## Como se destacar

- **Presença física:** fotos feitas no local valem mais que qualquer banco de imagens.
- **Google como diferencial:** a maioria dos social media esquece o Google Maps — e ele é onde o cliente local procura.
- **Respostas rápidas às avaliações**, sempre educadas, inclusive às críticas.
- **Datas locais:** aniversário da cidade, festas da região, jogos do time local.
- **Relatório com números que o dono entende:** ligações, rotas e mensagens, não só curtidas.

## Como escalar

1. **Especialize-se em um segmento** e reutilize calendários e modelos.
2. **Ofereça pacotes por rua ou centro comercial**: atender vizinhos facilita logística e indicação.
3. **Contrate um fotógrafo ou assistente** para as sessões no local.
4. **Some serviços:** site simples (capítulo 02), anúncios locais com acompanhamento de um adulto responsável pela conta e automação de atendimento (capítulo 08).
5. **Monte uma pequena agência local** com processos documentados.

## Primeiros sete dias

:::days
- Dia 1 | Escolha o segmento e analise 10 perfis de referência.
- Dia 2 | Crie os 8 modelos de post no Canva.
- Dia 3 | Monte um feed demonstrativo de 9 posts.
- Dia 4 | Liste 20 negócios do seu bairro e faça a análise do Google e do Instagram.
- Dia 5 | Prepare 5 diagnósticos de uma folha.
- Dia 6 | Visite ou envie mensagem para os 5 primeiros (com um responsável, se possível).
- Dia 7 | Faça follow-up e proponha o mês de teste.
:::

## Erros que devem ser evitados

- **Pedir senha do Instagram ou do Google.** Use sempre o acesso de colaborador ou gerente.
- **Publicar sem aprovação** do dono, especialmente preços e promoções.
- **Prometer seguidores ou vendas.** Prometa constância, qualidade e organização.
- **Comprar seguidores ou avaliações** — viola as regras das plataformas e prejudica o negócio.
- **Usar fotos de clientes** do estabelecimento sem autorização.
- **Responder críticas com grosseria** ou expor dados de clientes.

## Exemplo prático

:::case Ana, 16 anos, e a padaria da esquina
Ana passava todo dia em frente a uma padaria com fila de manhã, mas com Instagram parado havia dois meses e o horário de domingo errado no Google.

Com a mãe, entregou ao dono um diagnóstico de uma folha. Ele aceitou o mês de teste no pacote "Social local", por um valor ilustrativo de R$ 600. Ana fotografou a fornada das 7h, criou posts de "pão saindo agora" e respondeu a todas as avaliações pendentes.

No fim do mês, o relatório mostrou mais visualizações do perfil no Google e mais pedidos de rota. O dono renovou e indicou o salão ao lado.

**Por que funcionou:** diagnóstico concreto, presença física, foco no Google — onde o cliente local procura — e um relatório com números que o dono entendia.
:::

> O cliente local não procura a melhor empresa do mundo. Procura a melhor que ele consegue encontrar agora — garanta que seja a do seu cliente.
`,zk=`:::hook
Você já indicou um fone, um livro ou um tênis para um amigo — e ele comprou. No marketing de afiliados, essa indicação vira comissão. A diferença entre quem ganha alguns centavos e quem constrói uma renda é uma só: confiança acumulada ao longo do tempo.
:::

## A oportunidade

No marketing de afiliados, você divulga produtos de outras empresas com um link rastreado. Quando alguém compra por esse link, você recebe uma porcentagem. Não há estoque, entrega ou atendimento ao cliente final — mas também **não há salário**: você só ganha quando sua recomendação gera venda.

Existem três grandes tipos de programa:

- **Produtos físicos de lojas e marketplaces** (como o Amazon Associados): comissões normalmente pequenas por item, compensadas por volume.
- **Produtos digitais** (cursos, e-books, templates em plataformas como a Hotmart): comissões percentuais maiores, definidas por cada produtor.
- **Programas próprios de marcas**, que pagam por venda ou por cadastro.

:::warn Afiliado não é dinheiro rápido
É um modelo que costuma levar meses até gerar renda relevante, porque depende de audiência e confiança. Trate este capítulo como uma **construção de longo prazo**, que combina muito bem com o capítulo 09 (conteúdo próprio).
:::

Por que alguém paga: as empresas pagam comissão porque você traz clientes que elas não alcançariam sozinhas. Seu potencial de lucro está em **nichos específicos** (onde a recomendação é valorizada) e em conteúdo que continua gerando visitas por meses, como vídeos de busca e artigos.

## O que você precisa

### Habilidades
- **Escolha de nicho:** um tema que você entende e no qual as pessoas pesquisam antes de comprar.
- **Conteúdo útil:** comparações, testes, tutoriais e listas com critérios claros.
- **Noções de SEO:** escrever títulos e textos com as palavras que as pessoas digitam na busca.
- **Honestidade e transparência:** dizer o que é publicidade e mostrar pontos fracos dos produtos.
- **Leitura de métricas:** cliques, conversões e quais conteúdos geram vendas.

### Equipamentos
Um celular para vídeos e fotos; um computador ajuda para blog, Pinterest e planilhas de controle. Custo inicial pode ser zero.

## Ferramentas

:::tools
- [Amazon Associados](https://associados.amazon.com.br) | Programa de afiliados da Amazon Brasil para produtos físicos e digitais vendidos no site. | Leia o Contrato Operacional antes de se cadastrar (inclui requisitos de idade e regras de divulgação) e crie links só para produtos que você conhece.
- [Hotmart](https://hotmart.com/pt-br) | Plataforma brasileira de produtos digitais com programa de afiliação. | Avalie o produtor, a página de vendas, a política de reembolso e o histórico antes de se afiliar; confira nos termos as exigências de idade e cadastro.
- [Pinterest](https://br.pinterest.com) | Buscador visual em que as pessoas salvam ideias e planejam compras. | Crie pins verticais com título útil ("10 itens para organizar a escrivaninha") levando para um conteúdo seu, não direto para o link de compra.
- [TikTok](https://www.tiktok.com) | Rede de vídeos curtos com grande alcance para recomendações. | Faça vídeos de demonstração real do produto, com sua opinião sincera; respeite as regras de conteúdo comercial da plataforma.
- [Instagram](https://www.instagram.com) | Rede para Reels, stories e carrosséis. | Use carrosséis comparativos e stories com link; marque o conteúdo como publicidade quando for o caso.
- [Google Search Console](https://search.google.com/search-console) | Ferramenta gratuita do Google que mostra como seu site aparece na busca. | Se criar um blog, acompanhe por quais pesquisas as pessoas chegam até você e melhore esses conteúdos.
:::

## Como conseguir clientes

No modelo de afiliados, "conseguir clientes" significa **construir audiência e confiança**:

- **Escolha um nicho com intenção de compra:** organização de estudos, setup gamer econômico, papelaria, skincare básico, livros, equipamentos de corrida.
- **Responda perguntas reais:** "qual o melhor fone até R$ 200?", "vale a pena o modelo X?". Pesquise as dúvidas nos comentários de vídeos e fóruns.
- **Seja o filtro:** as pessoas não querem 50 opções; querem 3 boas opções com critérios explicados.

:::pro Conteúdo de busca dura mais
Um vídeo de dança some do feed em dias. Um vídeo ou artigo que responde "como escolher uma mochila para a escola" pode receber visitas por meses no YouTube, no Pinterest e no Google.
:::

## Execução passo a passo

:::steps
- Escolha o nicho | Algo que você usa e entende, com produtos que as pessoas pesquisam antes de comprar.
- Converse com seus responsáveis | Cadastros em programas de afiliados geralmente exigem maioridade; combine como fazer de forma legal (veja o capítulo especial).
- Leia as regras dos programas | Comissões, produtos permitidos, como divulgar e como os pagamentos são feitos.
- Crie seus canais | Um perfil focado no nicho (TikTok/Instagram), um perfil no Pinterest e, opcionalmente, um blog.
- Planeje 20 conteúdos | Comparações, listas, tutoriais, "vale a pena?" e erros comuns.
- Publique com constância | Por exemplo, 3 conteúdos por semana durante 3 meses.
- Use links rastreados | Um link diferente por canal para saber o que gera venda.
- Sinalize publicidade | Sempre deixe claro quando há link de afiliado ou parceria.
- Analise mensalmente | Quais conteúdos geram cliques e vendas? Faça mais do que funciona.
- Construa uma lista própria | Um canal de transmissão ou newsletter reduz a dependência dos algoritmos.
:::

:::legal Transparência é obrigação, não opção
O **Código de Defesa do Consumidor** (Lei 8.078/1990) proíbe publicidade enganosa e exige que a publicidade seja facilmente identificada como tal. O **Guia de Publicidade por Influenciadores Digitais do CONAR** (atualizado em 2026) orienta a identificar de forma clara conteúdos comerciais — inclusive com links de afiliado — com termos como **#publicidade**, **#publi** ou "link de afiliado", e trata da transparência em conteúdos feitos com IA. Seja transparente sempre: além de ser o correto, é o que constrói confiança.
:::

## Como cobrar

No modelo de afiliados, você não cobra o cliente: recebe comissões. A conta é sempre **cliques × taxa de conversão × comissão média**.

:::chart R$ Cálculo hipotético de um mês de conteúdo de nicho
- 2.000 cliques × 2% de conversão = 40 vendas | 40 | 40 vendas
- 40 vendas × R$ 6 de comissão média | 240 | R$ 240
- Mesmo tráfego com produto digital (R$ 40 de comissão) | 1600 | R$ 1.600
> Números totalmente hipotéticos para ilustrar a fórmula. Taxas de conversão e comissões reais variam muito por programa, produto e público — consulte as tabelas oficiais de cada programa.
:::

:::price
- Comissão por venda | Principal fonte: percentual sobre produtos físicos ou digitais. | Variável
- Parcerias pagas | Quando sua audiência cresce, marcas podem pagar por conteúdo patrocinado (sempre sinalizado). | Negociado
- Produto próprio | Com audiência fiel, você pode lançar o seu (capítulo 07). | Margem maior
:::

## Como se destacar

- **Teste de verdade** e mostre o produto em uso, com prós e contras.
- **Critérios claros:** preço, durabilidade, garantia, para quem serve e para quem não serve.
- **Atualize conteúdos antigos** com preços e modelos novos.
- **Recuse produtos ruins**, mesmo com comissão alta. Uma recomendação ruim custa a confiança de muitos seguidores.
- **Seja específico:** "setup de estudos até R$ 300" vende mais confiança do que "achadinhos".

## Como escalar

1. **Transforme os melhores vídeos em artigos e pins**, multiplicando os canais de busca.
2. **Crie páginas de "recomendações"** organizadas por categoria (links atualizados).
3. **Monte uma newsletter ou canal de transmissão** com ofertas selecionadas.
4. **Negocie parcerias diretas** com marcas do nicho quando tiver dados de audiência.
5. **Lance um produto digital próprio** que resolva o principal problema da sua audiência.

## Primeiros sete dias

:::days
- Dia 1 | Escolha o nicho e liste 30 perguntas reais que as pessoas fazem sobre ele.
- Dia 2 | Converse com seus responsáveis e leiam juntos as regras de 2 programas de afiliados.
- Dia 3 | Crie os perfis do nicho (TikTok ou Instagram + Pinterest) com bio clara.
- Dia 4 | Escreva roteiros para 6 conteúdos úteis (comparação, lista, tutorial).
- Dia 5 | Grave e publique os 2 primeiros, sinalizando publicidade quando houver link.
- Dia 6 | Crie 5 pins levando para seus conteúdos.
- Dia 7 | Monte uma planilha de controle: conteúdo, canal, link, cliques e vendas.
:::

## Erros que devem ser evitados

- **Mentir sobre o produto** ou dizer que usou o que nunca usou.
- **Esconder que é publicidade.** Use #publi, #publicidade ou "link de afiliado" de forma visível.
- **Mentir a idade para se cadastrar** em programas que exigem maioridade. Isso pode gerar bloqueio da conta e perda das comissões.
- **Espalhar links sem contexto** em grupos e comentários (spam).
- **Divulgar produtos de saúde ou financeiros milagrosos** — além de antiético, pode violar regras de publicidade.
- **Desistir no segundo mês.** Afiliados é um jogo de constância.

## Exemplo prático

:::case Rafael, 17 anos, e o nicho de setup de estudos
Rafael montou uma escrivaninha econômica e começou a mostrar no TikTok os itens que usava: luminária, suporte de notebook, organizadores. Os vídeos de "setup de estudos até R$ 300" geravam muitas perguntas.

Com o pai, leu as regras do programa de afiliados de uma grande loja. Como o cadastro exigia maioridade, a conta foi aberta no nome do pai, que acompanha os relatórios e recebe as comissões. Todos os vídeos com link trazem "link de afiliado" na tela e na legenda.

Nos três primeiros meses, as comissões foram pequenas. A partir do quarto mês, com 40 vídeos publicados e pins no Pinterest, os vídeos antigos continuaram gerando cliques e as comissões passaram a cobrir os gastos com novos equipamentos para testar.

**Por que funcionou:** nicho específico, recomendações testadas, transparência total e constância suficiente para o conteúdo começar a trabalhar sozinho.
:::

> Link de afiliado não vende nada sozinho. O que vende é a confiança de quem clica — e confiança não aceita atalhos.
`,Mk=`:::hook
Um serviço paga uma vez por cada hora que você trabalha. Um produto digital bem feito pode ser vendido cem vezes sem que você produza tudo de novo. É o primeiro passo para separar sua renda do seu relógio.
:::

## A oportunidade

Produtos digitais são arquivos ou acessos que resolvem um problema específico e podem ser vendidos repetidamente. Exemplos que adolescentes conseguem produzir bem:

- **Templates para Canva:** posts para nichos (nutricionistas, lojas de roupas), currículos, convites.
- **Planners e agendas** para estudos, vestibular, rotina, treinos.
- **Planilhas** de organização financeira, controle de estudos, controle de estoque simples.
- **Sistemas no Notion:** organização escolar, gestão de clientes, banco de ideias de conteúdo.
- **Guias e e-books curtos** sobre algo que você domina (ex.: "Como organizar o 3º ano para o ENEM").
- **Kits de produtividade e checklists.**

Por que alguém paga: porque economiza tempo. A pessoa poderia montar a própria planilha, mas prefere pagar um valor baixo por algo pronto, bonito e testado. O potencial de lucro está na **escala**: o custo de produzir uma cópia extra é quase zero.

:::info Comece pelo que você já resolveu
O melhor produto digital costuma ser um sistema que **você já usa** para resolver um problema seu. Se o seu planner de estudos funciona e seus colegas pedem uma cópia, você tem um ponto de partida validado.
:::

## O que você precisa

### Habilidades
- **Identificar um problema específico** de um público específico.
- **Design limpo e funcional:** bonito, mas principalmente fácil de usar.
- **Instruções claras:** um guia de uso curto, em texto ou vídeo.
- **Página de vendas simples:** o que é, para quem é, o que está incluído, imagens reais.
- **Atendimento:** responder dúvidas e corrigir problemas rapidamente.

### Equipamentos
Computador é recomendado para produzir. Custos iniciais baixos: as ferramentas têm planos gratuitos suficientes para começar.

## Ferramentas

:::tools
- [Canva](https://www.canva.com) | Criação de templates, planners em PDF, capas e imagens de divulgação. | Para vender templates do Canva, compartilhe o link de modelo e leia os termos de licença sobre uso de elementos da biblioteca em produtos para revenda.
- [Notion](https://www.notion.com) | Espaço de trabalho com páginas e bancos de dados; permite duplicar modelos. | Crie o sistema, teste por algumas semanas e compartilhe como modelo duplicável junto com um vídeo de uso.
- [Google Sheets](https://www.google.com/sheets/about/) | Planilhas on-line gratuitas com fórmulas, gráficos e formatação condicional. | Proteja as células com fórmulas, crie uma aba "Como usar" e entregue como cópia ("Fazer uma cópia").
- [Hotmart](https://hotmart.com/pt-br) | Plataforma brasileira para vender e entregar produtos digitais, com pagamento e área de membros. | Confira nos termos de uso os requisitos de idade e cadastro; se necessário, o produto pode ficar no cadastro do seu responsável legal.
- [Google Forms](https://www.google.com/forms/about/) | Formulários gratuitos. | Use para pesquisar o público antes de criar o produto e para coletar feedback depois da compra.
:::

:::legal Plataformas compatíveis com a sua idade
Plataformas de pagamento e venda exigem cadastro com dados pessoais e normalmente maioridade civil, ou permitem que menores atuem apenas com representação do responsável. **Não minta a idade.** Leia os termos com seus pais ou responsáveis e, se for o caso, use o cadastro deles, com você produzindo e eles administrando os recebimentos (detalhes no capítulo especial).
:::

## Como conseguir clientes

- **Nicho antes do produto:** "planner para quem vai fazer o ENEM" vende mais do que "planner bonito".
- **Mostre o produto em uso:** vídeos curtos preenchendo o planner ou usando a planilha.
- **Conteúdo gratuito útil** que leva ao produto: uma dica por dia sobre organização de estudos, por exemplo.
- **Pré-venda ou lista de espera:** valide antes de terminar tudo.
- **Parcerias:** professores, cursinhos ou criadores do nicho podem divulgar em troca de comissão.

:::msg Instagram Pesquisa com o público antes de criar
Oi! Estou criando um planner digital para quem vai fazer o ENEM e quero que ele resolva problemas reais. Você toparia responder 4 perguntas rápidas? Quem responder recebe a versão completa com desconto no lançamento. [link do formulário]
:::

## Execução passo a passo

:::steps
- Escolha um problema e um público | Ex.: "estudantes do 3º ano que não conseguem organizar a rotina de estudos".
- Valide a demanda | Pesquise no TikTok, YouTube e Pinterest o que as pessoas procuram; faça um formulário com 20 pessoas do público.
- Defina o produto mínimo | A versão mais simples que resolve o problema principal. Nada de 300 páginas.
- Produza a primeira versão | Design limpo, instruções claras e uma página "Comece aqui".
- Teste com 5 pessoas | Entregue de graça em troca de feedback e depoimento.
- Corrija e finalize | Ajuste o que gerou dúvida no teste.
- Monte a página de vendas | Benefícios, o que inclui, imagens reais, perguntas frequentes e política de reembolso.
- Configure a venda | Na plataforma escolhida, com o cadastro adequado à sua idade.
- Lance com conteúdo | Uma semana de conteúdos mostrando o problema e o produto em uso.
- Atualize e evolua | Use o feedback para criar a versão 2 ou produtos complementares.
:::

## Como cobrar

Produtos digitais simples costumam ter **preço baixo**, e o lucro vem da quantidade de vendas.

:::price
- Produto de entrada | Um template, uma planilha ou um checklist que resolve um problema pontual. | R$ 9 – 29
- Produto principal | Planner completo, sistema no Notion ou pacote de templates com vídeo de uso. | R$ 29 – 79 | Mais vendido
- Kit completo | Produto principal + extras + atualizações. | R$ 59 – 149
:::

:::chart R$ Simulação hipotética: um mês de vendas de um planner de R$ 39
- 10 vendas | 390 | R$ 390
- 30 vendas | 1170 | R$ 1.170
- 60 vendas | 2340 | R$ 2.340
> Valores brutos e totalmente hipotéticos. Desconte as taxas da plataforma de pagamento (consulte as tarifas oficiais) e impostos conforme a forma de formalização.
:::

## Como se destacar

- **Especificidade extrema:** um público, um problema, uma solução.
- **Experiência de uso:** a pessoa precisa entender em 2 minutos como usar.
- **Visual profissional,** com prévias reais do produto (não só mockups).
- **Suporte rápido e atualizações gratuitas** para quem já comprou.
- **Prova social:** depoimentos dos testadores (com autorização).

## Como escalar

1. **Crie uma linha de produtos** para o mesmo público (planner + planilha de notas + checklist de redação).
2. **Monte combos e kits** com desconto.
3. **Programa de afiliados próprio:** outros criadores divulgam seu produto em troca de comissão.
4. **Versões para outros nichos:** o mesmo sistema adaptado para concursos, faculdade, treinos.
5. **Produto premium:** acompanhamento ou mentoria em grupo, com supervisão de um adulto.

## Primeiros sete dias

:::days
- Dia 1 | Liste 5 problemas que você já resolveu para si mesmo e escolha um.
- Dia 2 | Pesquise o público e crie um formulário de validação.
- Dia 3 | Envie o formulário para 20 pessoas do público e analise as respostas.
- Dia 4 | Defina o produto mínimo e esboce a estrutura.
- Dia 5 | Produza a primeira versão.
- Dia 6 | Entregue para 5 testadores e grave um vídeo curto de uso.
- Dia 7 | Leia com seus responsáveis os termos da plataforma de venda e planejem o cadastro.
:::

## Erros que devem ser evitados

- **Revender conteúdo de terceiros** ou "PLR" sem direito, ou copiar templates de outros criadores.
- **Usar elementos sem licença** (fontes, imagens, ícones) em produto para revenda.
- **Produto genérico** para "todo mundo".
- **Passar meses produzindo** sem validar com ninguém.
- **Promessas exageradas:** "passe no vestibular com este planner". Seja honesto sobre o que o produto faz.
- **Ignorar o direito de arrependimento:** compras on-line têm prazo de 7 dias para desistência pelo Código de Defesa do Consumidor (art. 49).

## Exemplo prático

:::case Beatriz, 17 anos, e o planner do ENEM
Beatriz criou no Notion um sistema para organizar a revisão do ENEM: cronograma por matéria, banco de erros e controle de redações. Os colegas pediam cópias.

Ela fez um formulário com 25 estudantes e descobriu que a maior dor era "não saber o que revisar primeiro". Adicionou um painel de prioridades, testou com 5 colegas e gravou um vídeo de 4 minutos explicando o uso.

Com a mãe, leu os termos de uma plataforma de produtos digitais; o produto foi cadastrado na conta da mãe, que acompanha os recebimentos. O preço ilustrativo foi de R$ 34. Beatriz publicou vídeos curtos mostrando o sistema em uso e, no primeiro mês, as vendas pagaram as horas investidas. No semestre seguinte, lançou uma planilha de notas de redação como produto complementar.

**Por que funcionou:** problema real e validado, público específico, demonstração em vídeo e um produto que ela mesma usava.
:::

> Um serviço vende o seu tempo. Um produto vende a solução que você já encontrou — quantas vezes o mercado quiser.
`,Nk=`:::hook
Em muitas empresas, alguém passa horas por semana copiando dados de um formulário para uma planilha, mandando a mesma mensagem de confirmação e lembrando clientes de pagamentos. Cada uma dessas tarefas pode virar uma automação — e cada hora devolvida ao dono tem valor real.
:::

## A oportunidade

Automação é fazer sistemas conversarem sozinhos: quando algo acontece em um lugar (um formulário é enviado, um pagamento é aprovado, uma mensagem chega), uma ação acontece em outro (uma linha é criada na planilha, um e-mail é enviado, uma tarefa é aberta). Ferramentas visuais permitem montar esses fluxos **sem escrever código**, ligando blocos.

Exemplos de automações vendáveis para pequenas empresas:

- **Captação de contatos:** formulário do site → planilha → aviso no e-mail ou WhatsApp do vendedor.
- **Confirmações e lembretes** de agendamento por e-mail.
- **Organização de pedidos:** pedidos de formulário → planilha com status → resumo diário.
- **Respostas iniciais com IA:** classificar mensagens e sugerir respostas para revisão humana.
- **Relatórios automáticos:** resumo semanal de vendas ou atendimentos.
- **Onboarding de clientes:** quando um contrato é fechado, cria pastas, envia boas-vindas e abre tarefas.

Por que alguém paga: porque automação **economiza horas todo mês e reduz erros**. O potencial de lucro está em projetos de implementação e, principalmente, em planos de manutenção — automações precisam ser monitoradas e ajustadas.

:::warn É o capítulo mais técnico
Automação exige lógica, paciência para testar e responsabilidade com dados de clientes. Comece com fluxos simples para você mesmo antes de vender. É também um dos caminhos com maior potencial de crescimento justamente por isso.
:::

## O que você precisa

### Habilidades
- **Pensamento em processos:** desenhar o passo a passo atual e o ideal.
- **Lógica básica:** gatilhos, ações, condições ("se… então…"), filtros e laços.
- **Planilhas:** organizar dados em colunas, fórmulas simples, validação.
- **Noções de APIs e webhooks:** como sistemas enviam dados uns para os outros.
- **Testes e documentação:** prever o que pode dar errado e registrar como tudo funciona.
- **Proteção de dados:** entender e aplicar a LGPD no básico.

### Equipamentos
Computador obrigatório. As ferramentas têm planos gratuitos com limite de execuções por mês, suficientes para aprender e para projetos pequenos.

## Ferramentas

:::tools
- [Make](https://www.make.com) | Plataforma visual para criar automações ligando aplicativos em "cenários". | Comece com cenários de 2 a 3 módulos (formulário → planilha → e-mail) e use a função de execução de teste para ver os dados passando.
- [n8n](https://n8n.io) | Ferramenta de automação com editor visual, que pode ser usada na nuvem ou instalada no próprio servidor. | Boa para fluxos mais complexos e com IA; explore os modelos prontos da comunidade antes de montar do zero.
- [Zapier](https://zapier.com) | Plataforma de automação com milhares de integrações prontas. | Útil quando o cliente já usa aplicativos populares; monte "Zaps" simples e verifique o limite de tarefas do plano.
- [Google Sheets](https://www.google.com/sheets/about/) | Planilhas on-line que servem como base de dados simples para muitas automações. | Defina colunas fixas, uma linha por registro e uma coluna de status (novo, em andamento, concluído).
- [Google Forms](https://www.google.com/forms/about/) | Formulários gratuitos que alimentam planilhas automaticamente. | Use como entrada de dados nos primeiros projetos; inclua aviso sobre o uso dos dados.
- [ChatGPT](https://chatgpt.com) | Assistente de IA que ajuda a planejar fluxos, escrever fórmulas e explicar mensagens de erro. | Cole a mensagem de erro e o desenho do fluxo e peça uma explicação passo a passo; confira sempre a solução em teste.
- [Claude](https://claude.ai) | Assistente de IA útil para revisar a lógica de processos, documentar automações e criar rascunhos de texto. | Peça para transformar o fluxo em documentação clara para o cliente; para usar IA dentro das automações, comece por classificação ou rascunhos sempre revisados por uma pessoa.
:::

## Como conseguir clientes

- **Comece por quem você já atende** (sites, marketing local, vídeos): você conhece o processo e vê as tarefas repetitivas.
- **Pergunte "o que você faz toda semana que é sempre igual?"** — a resposta é a sua proposta.
- **Mostre um vídeo curto de uma automação funcionando** (com dados fictícios). Ver o fluxo acontecendo convence mais do que explicar.
- **Foque em segmentos com muitos agendamentos e contatos:** clínicas, escolas de idiomas, academias, prestadores de serviço.

:::msg E-mail Proposta de diagnóstico de processos
Assunto: Uma ideia para economizar horas no atendimento da [empresa]

Olá, [nome]! Sou [seu nome] e crio automações simples para pequenas empresas — por exemplo, fazer os contatos do formulário do site irem direto para uma planilha organizada, com aviso automático para a equipe.

Gravei um vídeo de 1 minuto mostrando um exemplo com dados fictícios: [link].

Se fizer sentido, posso fazer um diagnóstico gratuito de 20 minutos para listar as tarefas repetitivas que poderiam ser automatizadas. Que tal?

[seu nome] · [contato do responsável, se aplicável]
:::

## Execução passo a passo

:::steps
- Aprenda o básico em uma ferramenta | Escolha Make ou n8n e faça os tutoriais oficiais; automatize algo da sua rotina (ex.: tarefas da escola).
- Monte 3 automações de portfólio | Captação de contatos, lembrete de agendamento e relatório semanal, com dados fictícios. Grave vídeos curtos de cada uma.
- Faça o diagnóstico do cliente | Desenhe o processo atual: quem faz o quê, quanto tempo leva, onde há erros.
- Proponha o fluxo ideal | Desenhe o novo processo com gatilhos e ações; estime as horas economizadas.
- Defina escopo e acessos | Quais sistemas serão conectados; as contas devem ser do cliente, com você como convidado.
- Construa em ambiente de teste | Use dados fictícios; nunca teste com dados reais de clientes do seu cliente.
- Teste cenários de erro | Campo vazio, dado duplicado, sistema fora do ar, formato errado. O que acontece?
- Documente | Um documento com o desenho do fluxo, o que cada etapa faz, onde estão as contas e o que fazer se parar.
- Coloque em produção acompanhado | Primeira semana com monitoramento diário.
- Treine e ofereça manutenção | Mostre ao cliente como verificar se está funcionando e proponha o plano mensal.
:::

:::flow
- Formulário enviado
- Linha criada na planilha
- Filtro: contato válido?
- Aviso para a equipe
- E-mail de confirmação ao interessado
- Resumo semanal automático
:::

:::legal Proteção de dados (LGPD)
A **Lei Geral de Proteção de Dados** (Lei 13.709/2018) se aplica a quem trata dados pessoais — nome, telefone, e-mail, CPF. Em automações: colete só o necessário, informe para que os dados serão usados, guarde-os em contas do cliente (não nas suas), limite quem tem acesso e apague dados de teste. **Nunca** envie dados sensíveis (saúde, por exemplo) para ferramentas de IA sem autorização expressa e avaliação do cliente.
:::

## Como cobrar

Cobre pelo **valor do tempo economizado**, não pelo número de blocos do fluxo.

:::price
- Automação simples | Um fluxo com 2 a 4 etapas (ex.: formulário → planilha → aviso), testes e documentação. | R$ 400 – 900
- Pacote de processos | 3 a 5 automações integradas para um setor (atendimento, agendamento, relatórios). | R$ 1.500 – 4.000 | Mais vendido
- Manutenção | Monitoramento, ajustes, correções e uma melhoria por mês. | R$ 200 – 600/mês
:::

:::chart h Exemplo hipotético de horas economizadas por mês em uma clínica
- Copiar contatos para a planilha | 8 | 8 h
- Confirmar agendamentos | 10 | 10 h
- Montar relatório semanal | 4 | 4 h
> Estimativa ilustrativa para mostrar como apresentar valor ao cliente. Meça o tempo real com o próprio cliente no diagnóstico.
:::

## Como se destacar

- **Documentação impecável:** o cliente não pode ficar refém de você.
- **Testes de erro** e alertas quando algo falha.
- **Linguagem de negócio:** fale em horas economizadas e erros evitados, não em "webhooks".
- **Segurança:** acessos de convidado, senhas fora de mensagens, dados mínimos.
- **Painel simples** para o cliente acompanhar o que a automação fez.

## Como escalar

1. **Modelos por segmento** (clínicas, escolas, lojas) que você adapta rapidamente.
2. **Parcerias com quem faz sites e marketing**, que recebem pedidos de automação.
3. **Planos de manutenção** em todos os projetos.
4. **Automações com IA** (classificação de mensagens, rascunhos de respostas), sempre com revisão humana.
5. **Evolua para programação** (JavaScript ou Python) para projetos maiores.

## Primeiros sete dias

:::days
- Dia 1 | Crie conta gratuita no Make ou no n8n e conclua o tutorial inicial.
- Dia 2 | Automatize algo seu: formulário → planilha → e-mail para você.
- Dia 3 | Monte a automação de captação de contatos com dados fictícios.
- Dia 4 | Monte a de lembrete de agendamento e teste 5 cenários de erro.
- Dia 5 | Escreva a documentação de uma automação e grave um vídeo de 1 minuto.
- Dia 6 | Liste 10 empresas (ou seus clientes atuais) com tarefas repetitivas.
- Dia 7 | Envie 5 propostas de diagnóstico gratuito.
:::

## Erros que devem ser evitados

- **Testar com dados reais** de pessoas.
- **Criar contas no seu nome** para a empresa do cliente.
- **Não prever erros:** uma automação que falha em silêncio é pior do que nenhuma.
- **Automatizar um processo ruim:** primeiro organize o processo, depois automatize.
- **Deixar a IA responder clientes sozinha** sem revisão, especialmente em saúde, finanças ou temas sensíveis.
- **Entregar sem documentação.**

## Exemplo prático

:::case Lucas, 17 anos, e a escola de idiomas
Lucas já fazia o site de uma escola de idiomas. Percebeu que a secretária copiava à mão os contatos do formulário para uma planilha e esquecia de responder alguns.

Ele propôs uma automação: formulário do site → planilha com status → aviso para a secretária → e-mail automático de boas-vindas com os horários das turmas. Construiu tudo com dados fictícios, testou campos vazios e contatos duplicados e documentou o fluxo em duas páginas.

Com a mãe acompanhando o contrato, cobrou um valor ilustrativo de R$ 700 pela implementação e R$ 250 por mês de manutenção. Todas as contas ficaram no e-mail da escola. A secretária deixou de perder contatos e passou a usar o tempo para ligar para os interessados.

**Por que funcionou:** ele enxergou a tarefa repetitiva dentro de um cliente que já confiava nele, mostrou o valor em horas economizadas e entregou com documentação e segurança.
:::

> Automatizar não é substituir pessoas. É devolver a elas o tempo que estava preso em tarefas que uma máquina faz melhor.
`,Rk=`:::hook
Todos os outros capítulos ensinam a ter clientes. Este ensina a ter algo diferente: uma audiência. Ela demora mais para crescer, mas quem conquista a atenção de um público específico ganha um ativo que nenhum cliente pode cancelar de uma hora para outra.
:::

## A oportunidade

Criar conteúdo próprio é construir um canal — no TikTok, YouTube, Instagram ou em uma newsletter — sobre um tema que interessa a um público definido. Com o tempo, a audiência pode gerar renda de várias formas:

- **Programas de monetização das plataformas** (que geralmente exigem maioridade ou conta vinculada a um responsável).
- **Publicidade e parcerias com marcas** (sempre sinalizadas).
- **Marketing de afiliados** (capítulo 06).
- **Produtos digitais próprios** (capítulo 07).
- **Serviços:** a audiência atrai clientes para os seus serviços dos capítulos anteriores.

Por que funciona: empresas pagam para alcançar públicos específicos, e pessoas compram de quem confiam. O potencial é alto, mas **é o caminho mais lento e imprevisível** deste livro — trate como construção de longo prazo.

### Canal sem aparecer
Nem todo canal precisa do seu rosto. Formatos "faceless" (sem aparecer) funcionam bem em vários nichos:

- **Tela gravada:** tutoriais de apps, jogos, programação, Excel.
- **Mãos e objetos:** papelaria, culinária, montagem, desenho.
- **Narração com imagens:** curiosidades, história, ciência, resumos de livros (com imagens licenciadas).
- **Texto na tela:** dicas rápidas, listas, citações com fundo em movimento.

:::tip Privacidade em primeiro lugar
Mesmo mostrando o rosto, não exponha nome completo, escola, endereço, rotina ou uniforme. Converse com seus responsáveis sobre o que pode e o que não pode aparecer.
:::

## O que você precisa

### Habilidades
- **Escolher um nicho e um público** ("dicas de estudo para o ENEM", não "conteúdo variado").
- **Roteiro e ganchos:** prender a atenção nos primeiros segundos e entregar valor rápido.
- **Edição** (capítulo 03) e **design de capas** (capítulo 01).
- **Constância:** publicar com regularidade por meses.
- **Análise de métricas:** retenção, compartilhamentos e salvamentos.

### Equipamentos
Celular com boa câmera e microfone de lapela simples (opcional, mas melhora muito o áudio). Luz natural de janela basta no início.

## Ferramentas

:::tools
- [TikTok Studio](https://www.tiktok.com/tiktokstudio) | Painel do TikTok para criadores, com métricas de vídeos, público e ferramentas de publicação. | Veja a retenção e a origem das visualizações de cada vídeo; repita os formatos que mantêm as pessoas até o fim.
- [YouTube Studio](https://studio.youtube.com) | Painel do YouTube com análises detalhadas de retenção, público e busca. | Use a aba de pesquisa do público para descobrir o que seus espectadores procuram e transforme em próximos vídeos.
- [CapCut](https://www.capcut.com) | Edição de vídeos curtos com legendas automáticas. | Crie um modelo fixo de legenda e abertura para o canal ficar reconhecível.
- [Canva](https://www.canva.com) | Capas, miniaturas, carrosséis e identidade visual do canal. | Faça um padrão de miniatura com cores fixas e texto de no máximo 4 palavras.
- [ChatGPT](https://chatgpt.com) | Assistente de IA para brainstorm de temas, estrutura de roteiros e títulos. | Peça 30 ideias de vídeo para o seu nicho, escolha as melhores e escreva o roteiro com a sua voz; verifique qualquer dado que a IA apresentar.
:::

:::legal Monetização e idade
Os programas de monetização das plataformas têm regras de idade. O YouTube, por exemplo, exige que o criador tenha **18 anos ou mais** para ter conta própria no AdSense, ou que vincule a conta do **pai, mãe ou responsável legal**. O programa de recompensas para criadores do TikTok exige **18 anos ou mais**. Regras mudam: confira sempre nas páginas oficiais de ajuda de cada plataforma, com seus responsáveis.
:::

## Como conseguir clientes

No conteúdo próprio, o "cliente" é o espectador. Como conquistar:

- **Resolva uma dúvida por vídeo**, de forma direta.
- **Séries:** "Dia 1 de 30 estudando para o ENEM" cria hábito de voltar.
- **Responda comentários com vídeo:** as perguntas do público são as melhores pautas.
- **Colaborações** com criadores do mesmo tamanho e nicho.
- **Leve as pessoas para um canal seu:** newsletter ou canal de transmissão, para não depender só do algoritmo.

:::msg E-mail Proposta para uma marca (quando já houver audiência)
Assunto: Parceria com o canal [nome] — público de [nicho]

Olá, equipe da [marca]! Sou [seu nome], criador(a) do canal [nome], sobre [nicho]. Meu público é formado principalmente por [descrição], e meus vídeos têm em média [X] visualizações (dados do painel em anexo).

Uso [produto] no meu dia a dia e acredito que faz sentido para a minha audiência. Proponho um vídeo de demonstração, sinalizado como publicidade, conforme as orientações do CONAR.

Meus responsáveis acompanham as negociações e podem ser contatados em [contato]. Posso enviar o mídia kit?

[seu nome]
:::

## Execução passo a passo

:::steps
- Defina nicho e formato | Tema + público + formato (com ou sem rosto). Escreva em uma frase: "Ajudo [público] a [resultado] com vídeos de [formato]".
- Estude 20 canais do nicho | Anote ganchos, duração, frequência e os vídeos mais vistos.
- Monte a identidade | Nome, foto, bio clara, padrão de capa e legenda.
- Crie um banco de 50 ideias | Use dúvidas reais do público, comentários e buscas.
- Grave em lotes | Grave 5 a 10 vídeos de uma vez no fim de semana.
- Publique com regularidade | Defina um ritmo realista (ex.: 4 vídeos por semana) e mantenha por 3 meses.
- Analise a cada 2 semanas | Quais vídeos tiveram mais retenção e compartilhamentos? Faça variações deles.
- Interaja com a comunidade | Responda comentários e transforme perguntas em vídeos.
- Prepare a monetização | Com seus responsáveis, verifique as regras de cada plataforma e monte um mídia kit simples.
- Diversifique | Afiliados, produto próprio ou serviços para a sua audiência.
:::

## Como cobrar

Quando a audiência crescer, as fontes de receita se somam:

:::price
- Monetização da plataforma | Participação na receita de anúncios ou programas de recompensa, conforme regras e idade. | Variável
- Publicidade sinalizada | Vídeo ou série para uma marca do nicho, negociado com base no alcance e no engajamento. | Negociado por entrega | Mais comum
- Afiliados e produtos | Comissões e venda de produtos próprios para a audiência. | Variável
:::

:::chart % Exemplo hipotético de composição da renda de um canal pequeno de nicho
- Publicidade sinalizada | 45 | 45%
- Afiliados | 25 | 25%
- Produto digital próprio | 20 | 20%
- Monetização da plataforma | 10 | 10%
> Ilustração de como canais costumam diversificar receitas; não representa dados de mercado. Em canais pequenos, a monetização direta da plataforma costuma ser a menor parte.
:::

## Como se destacar

- **Nicho bem definido** e promessa clara na bio.
- **Formato reconhecível:** abertura, legenda e capa padronizadas.
- **Valor nos primeiros segundos,** sem enrolação.
- **Opinião própria:** a IA ajuda na estrutura, mas a sua visão é o que diferencia.
- **Transparência:** parcerias sempre sinalizadas.

## Como escalar

1. **Reaproveite cada conteúdo** em várias plataformas (TikTok, Reels, Shorts, Pinterest).
2. **Crie vídeos longos** no YouTube a partir dos curtos que performam melhor.
3. **Monte uma newsletter** para ter contato direto com o público.
4. **Contrate um editor** quando a demanda passar do seu tempo.
5. **Lance produtos próprios** a partir das dúvidas mais frequentes.

## Primeiros sete dias

:::days
- Dia 1 | Escreva a frase do canal e escolha o formato (com ou sem rosto).
- Dia 2 | Analise 20 canais do nicho e anote os padrões.
- Dia 3 | Crie nome, bio, foto e padrão de capa; combine com seus responsáveis as regras de privacidade.
- Dia 4 | Monte o banco de 50 ideias.
- Dia 5 | Escreva 7 roteiros curtos com gancho, conteúdo e fechamento.
- Dia 6 | Grave e edite os 7 vídeos em lote.
- Dia 7 | Publique o primeiro e agende os demais para a semana.
:::

## Erros que devem ser evitados

- **Expor dados pessoais**, localização, escola ou rotina.
- **Mentir a idade** para acessar programas de monetização. Use os caminhos oficiais com seus responsáveis.
- **Usar músicas, imagens e trechos de vídeos protegidos** sem licença.
- **Esconder publicidade.**
- **Comparar seu início com canais grandes** e desistir no primeiro mês.
- **Postar sobre tudo:** sem nicho, o algoritmo e o público não entendem para quem é o canal.
- **Copiar conteúdo de outros criadores** ou publicar textos de IA sem revisão.

## Exemplo prático

:::case Pedro, 16 anos, e o canal de Excel sem aparecer
Pedro gostava de planilhas e percebeu que muita gente procurava "como fazer PROCV". Criou um canal sem mostrar o rosto: tela gravada, narração curta e legenda grande. A frase do canal: "Ajudo estudantes e iniciantes a dominar Excel em vídeos de 30 segundos".

Gravava 8 vídeos todo domingo e publicava 4 por semana. Nos primeiros dois meses, o crescimento foi lento. No terceiro, um vídeo sobre "planilha de gastos do mês" foi muito compartilhado e trouxe milhares de seguidores.

Com o pai, ele verificou as regras de monetização da plataforma e vinculou o que era permitido à conta do responsável. Também lançou uma planilha de orçamento pessoal como produto digital, cadastrada no nome do pai. Uma escola de cursos procurou o canal para uma parceria sinalizada.

**Por que funcionou:** nicho de busca, formato simples e repetível, constância por meses e diversificação das receitas.
:::

> Seguidores não pagam boletos. O que paga é a confiança de um público que sabe exatamente por que segue você.
`,Dk=`:::hook
Toda semana alguém precisa apresentar uma proposta, um projeto ou um trabalho — e quase ninguém sabe transformar informação em slides claros e bonitos. Uma boa apresentação faz uma empresa parecer maior e uma ideia parecer mais certa. Isso vale dinheiro.
:::

## A oportunidade

Apresentações estão em todo lugar: empresas apresentam propostas comerciais, startups buscam investidores, professores preparam aulas, palestrantes sobem ao palco e universitários defendem trabalhos. Muitos têm o conteúdo, mas não o tempo nem o olhar para organizar a mensagem.

Os serviços mais pedidos:

- **Apresentações comerciais:** propostas de venda, catálogos de serviços.
- **Pitch decks** para startups e projetos.
- **Apresentações institucionais:** quem somos, números, cases.
- **Materiais para palestras e eventos.**
- **Slides para aulas e cursos** (inclusive cursos on-line).
- **Modelos (templates) de apresentação** com a identidade da empresa, para a equipe reutilizar.

:::info Uma regra sobre trabalhos acadêmicos
Ajudar no **design** e na **organização visual** de uma apresentação é um serviço legítimo. Fazer o trabalho escolar ou acadêmico de outra pessoa (o conteúdo, a pesquisa) não é: pode violar regras de instituições de ensino. Deixe claro na sua oferta que você cuida do design e da clareza visual a partir do conteúdo do cliente.
:::

Por que alguém paga: porque uma apresentação ruim pode custar um contrato ou um investimento. O potencial de lucro está em **clientes corporativos** e na venda de **templates de marca**, que geram pedidos de atualização.

## O que você precisa

### Habilidades
- **Storytelling:** problema → solução → prova → próximo passo.
- **Síntese:** transformar parágrafos em títulos e tópicos curtos.
- **Hierarquia visual:** um ponto principal por slide, alinhamento, contraste.
- **Visualização de dados:** gráficos simples que mostram uma ideia por vez.
- **Consistência:** cores, fontes e espaçamentos padronizados.

### Equipamentos
Computador recomendado. As ferramentas têm versões gratuitas ou on-line.

## Ferramentas

:::tools
- [PowerPoint](https://www.microsoft.com/microsoft-365/powerpoint) | Software de apresentações da Microsoft, padrão em muitas empresas, com versão web gratuita. | Domine "Slide Mestre" para criar templates de marca e use o recurso Designer para ideias de layout.
- [Canva](https://www.canva.com) | Apresentações com modelos visuais, gráficos e animações, editáveis no navegador. | Ideal para clientes que vão editar depois; crie o kit da marca e entregue o link de edição.
- [Figma](https://www.figma.com) | Ferramenta de design com controle preciso de layout. | Use para pitch decks e apresentações de alto nível visual; exporte em PDF e compartilhe também o arquivo editável quando contratado.
- [Google Slides](https://www.google.com/slides/about/) | Apresentações on-line gratuitas, com colaboração em tempo real. | Ótimo para equipes que trabalham no Google Workspace; organize com layouts personalizados no "Editar tema".
- [Google Fonts](https://fonts.google.com) | Fontes gratuitas com licença aberta. | Escolha no máximo duas fontes e garanta que estejam disponíveis no computador de quem vai apresentar.
:::

## Como conseguir clientes

- **Empresas e profissionais que fazem propostas comerciais:** arquitetos, consultores, agências, construtoras.
- **Startups e projetos de empreendedorismo** em incubadoras, feiras de ciências e eventos de inovação.
- **Professores e criadores de cursos on-line.**
- **Palestrantes de eventos locais.**
- **Redesign gratuito de 3 slides:** pegue uma apresentação pública do cliente (ou peça uma) e redesenhe 3 slides como amostra.

:::msg LinkedIn Abordagem com redesign
Olá, [nome]! Sou [seu nome] e faço design de apresentações comerciais. Vi a apresentação da [empresa] que vocês publicaram e redesenhei 3 slides para mostrar como a proposta pode ficar mais clara e mais forte visualmente: [link]. Se fizer sentido, posso criar um template completo com a identidade de vocês.
:::

## Execução passo a passo

:::steps
- Estude boas apresentações | Analise 20 pitch decks e apresentações de referência; anote estrutura e padrões visuais.
- Crie 3 peças de portfólio | Um pitch deck, uma proposta comercial e uma aula, com marcas fictícias. Mostre antes e depois.
- Monte o briefing | Objetivo, público, tempo de apresentação, conteúdo, identidade visual e prazo.
- Organize a narrativa primeiro | Escreva os títulos de todos os slides antes de desenhar qualquer um.
- Defina o sistema visual | Grid, fontes, cores, estilo de ícones e gráficos.
- Desenhe os slides | Um ponto principal por slide; textos curtos; gráficos simples.
- Revise com o cliente | Uma ou duas rodadas de ajuste previstas na proposta.
- Entregue completo | Arquivo editável + PDF + fontes usadas + guia rápido de edição.
- Ofereça o template | Um modelo de marca para a equipe usar nas próximas apresentações.
- Peça depoimento | Pergunte o resultado da apresentação e registre (com autorização).
:::

:::flow
- Briefing
- Roteiro de títulos
- Sistema visual
- Slides
- Revisão
- Entrega + template
:::

## Como cobrar

:::price
- Redesign | Até 15 slides a partir do conteúdo e do arquivo do cliente. | R$ 250 – 600
- Apresentação completa | Até 20 slides com narrativa, gráficos e ícones, 2 rodadas de ajuste. | R$ 600 – 1.500 | Mais vendido
- Template de marca | Slide mestre com 15 a 25 layouts, guia de uso e arquivo editável. | R$ 900 – 2.500
:::

:::chart R$ Comparação hipotética: cobrança por slide x por projeto
- 20 slides × R$ 30 por slide | 600 | R$ 600
- Projeto com narrativa e template | 1400 | R$ 1.400
> Valores ilustrativos. A ideia é mostrar que cobrar pelo resultado (narrativa + sistema visual) costuma valorizar mais o trabalho do que cobrar por slide.
:::

## Como se destacar

- **Narrativa antes do design:** entregue também o roteiro de títulos.
- **Gráficos limpos**, com a conclusão escrita no título ("Vendas cresceram no segundo semestre").
- **Arquivos organizados:** fontes, imagens e guia de edição.
- **Prazos curtos** para apresentações urgentes (com valor extra).
- **Dicas de fala:** notas do apresentador com os pontos principais de cada slide.

## Como escalar

1. **Templates de marca** para empresas, com atualizações periódicas.
2. **Pacotes para eventos:** todos os palestrantes de um evento com o mesmo padrão visual.
3. **Venda de templates prontos** como produto digital (capítulo 07).
4. **Parcerias com agências e consultores** que precisam de apresentações para clientes.
5. **Some habilidades:** design de marca (capítulo 01) e vídeos curtos para divulgar palestras (capítulo 03).

## Primeiros sete dias

:::days
- Dia 1 | Analise 20 apresentações de referência e anote padrões.
- Dia 2 | Domine os recursos de slide mestre (PowerPoint) ou kit de marca (Canva).
- Dia 3 | Crie um pitch deck fictício de 10 slides.
- Dia 4 | Crie uma proposta comercial fictícia e faça o "antes e depois" de 3 slides.
- Dia 5 | Monte o briefing, a proposta e os pacotes de preço.
- Dia 6 | Liste 20 empresas, professores ou startups e escolha 5 para redesenhar 3 slides.
- Dia 7 | Envie as abordagens com os redesigns.
:::

## Erros que devem ser evitados

- **Slides com parágrafos inteiros.** Apresentação não é documento.
- **Fontes que não existem no computador do cliente** — a apresentação "quebra" na hora.
- **Imagens e ícones sem licença.**
- **Fazer o trabalho acadêmico de outra pessoa.** Ofereça design, não autoria.
- **Escopo sem limite** de slides e revisões.
- **Gráficos distorcidos** que exageram dados — isso compromete a credibilidade do cliente.

## Exemplo prático

:::case Marina, 16 anos, e a construtora local
Marina aprendeu design de apresentações refazendo os próprios trabalhos da escola. Montou três peças de portfólio e encontrou no LinkedIn uma construtora pequena que publicava propostas comerciais com slides cheios de texto.

Ela redesenhou 3 slides como amostra e enviou com uma mensagem curta. O diretor contratou uma apresentação institucional completa por um valor ilustrativo de R$ 900, com o pai de Marina participando da negociação e da emissão do recibo.

Na entrega, Marina incluiu um template de marca com 15 layouts e um guia de edição. Dois meses depois, a construtora pediu uma nova proposta e indicou um escritório de arquitetura parceiro.

**Por que funcionou:** amostra concreta do antes e depois, foco na clareza da mensagem e um template que gerou trabalho recorrente.
:::

> Uma ideia boa mal apresentada perde para uma ideia comum bem apresentada. Quem domina a apresentação muda esse jogo — para os outros.
`,Lk=`:::hook
Saber fazer é metade do caminho. A outra metade é fazer alguém confiar o dinheiro dele em você pela primeira vez. Este capítulo transforma a parte mais assustadora — falar com clientes — em um processo que você pode repetir.
:::

## Por que o primeiro cliente é o mais difícil

Sem portfólio, sem depoimentos e sem experiência, o primeiro cliente compra três coisas: **a sua amostra, a sua clareza e a sua confiabilidade**. Você não precisa parecer uma grande empresa; precisa mostrar que entendeu o problema dele e que vai entregar o que prometeu.

:::flow
- Portfólio mínimo
- Lista de prospecção
- Abordagem personalizada
- Conversa e diagnóstico
- Proposta clara
- Entrega e depoimento
:::

## Construindo um portfólio do zero

Você não precisa de clientes para ter portfólio. Precisa de **projetos que demonstrem resultado**:

- **Projetos fictícios bem feitos:** uma marca inventada com problema e solução explicados.
- **Redesigns de "antes e depois":** pegue algo público e mostre como ficaria melhor (sem publicar como se fosse trabalho contratado).
- **Projetos para pessoas próximas:** o comércio de um familiar, o grupo da escola, uma ONG do bairro — com autorização.
- **Estudos de caso curtos:** problema → o que você fez → por que fez → resultado esperado.

:::checklist Portfólio mínimo pronto
- [ ] 3 a 5 projetos do mesmo tipo de serviço
- [ ] Cada projeto com contexto (problema) e solução
- [ ] Um link único (Behance, Notion, site simples ou PDF)
- [ ] Formas de contato e o nome do responsável, se você for menor de idade
- [ ] Tudo revisado: sem erros de português, com imagens nítidas
:::

:::tip Portfólio é sobre o cliente, não sobre você
Em vez de "sei usar Figma e Canva", mostre "criei uma identidade para uma cafeteria que precisava parecer mais premium". O cliente quer ver o problema dele resolvido em outra pessoa.
:::

## Prospecção: onde estão os clientes

### Redes sociais e Google Maps
Procure sinais visíveis de um problema que você resolve: perfil parado, fotos ruins, sem site, avaliações sem resposta, vídeos sem legenda.

### Rede próxima
Familiares, vizinhos, amigos dos seus pais, professores e comerciantes que você já conhece. Avise que está começando e o que você faz — sem pedir favor, oferecendo valor.

### Plataformas de trabalho freelancer
Existem sites que conectam freelancers e clientes, mas eles normalmente exigem maioridade no cadastro. **Leia os termos com seus responsáveis** antes de criar conta e nunca minta a idade.

### Planilha de prospecção
Organize os contatos para não depender da memória:

:::table Modelo de planilha de prospecção
| Empresa | Contato | Canal | Problema observado | Data da abordagem | Follow-up | Status |
|---|---|---|---|---|---|---|
| Hamburgueria X | Dono (Carlos) | WhatsApp | Sem site, cardápio só no direct | 03/03 | 07/03 | Aguardando |
| Salão Y | Recepção | Instagram | Último post há 6 semanas | 03/03 | 07/03 | Respondeu |
| Clínica Z | Gerente | E-mail | Site lento no celular | 04/03 | 08/03 | Proposta enviada |
:::

## Abordagens que funcionam

Toda boa abordagem tem quatro partes: **quem você é, o que você notou, o que você oferece e um próximo passo pequeno**. Nada de textos longos, elogios genéricos ou "trabalho com marketing digital".

### WhatsApp

:::msg WhatsApp Primeira mensagem com amostra
Oi, [nome], tudo bem? Sou [seu nome], de [cidade]. Trabalho com [serviço] para [segmento]. Vi que [problema observado] e preparei uma amostra rápida de como poderia ficar: [link ou imagem]. Posso te explicar em 2 minutos como funcionaria?
:::

:::msg WhatsApp Follow-up depois de 3 a 4 dias
Oi, [nome]! Passando só para saber se conseguiu ver a amostra que mandei. Se não for o momento, sem problemas — fico à disposição. 🙂
:::

:::msg WhatsApp Indicação de alguém conhecido
Oi, [nome]! Sou [seu nome], a [pessoa que indicou] me passou seu contato. Faço [serviço] e acabei de entregar [projeto] para ela. Ela comentou que vocês estavam pensando em [necessidade]. Posso te mostrar alguns exemplos?
:::

### Instagram

:::msg Instagram Direct para um perfil comercial
Oi! Sou [seu nome] e faço [serviço] para [segmento]. Adorei [algo específico e verdadeiro do perfil]. Notei que [problema] e fiz uma versão rápida para mostrar uma ideia — posso enviar aqui?
:::

:::msg Instagram Resposta quando perguntam o preço logo de cara
Claro! Depende do que vocês precisam, mas tenho três pacotes, a partir de [valor]. Para indicar o melhor, posso te fazer 3 perguntas rápidas sobre o negócio?
:::

### E-mail

:::msg E-mail Abordagem formal para empresas
Assunto: Uma sugestão para [resultado] da [empresa]

Olá, [nome]!

Meu nome é [seu nome] e trabalho com [serviço] para [segmento]. Analisei [o que você analisou] da [empresa] e encontrei três oportunidades:

1. [oportunidade 1]
2. [oportunidade 2]
3. [oportunidade 3]

Preparei uma amostra de como ficaria: [link].

Se fizer sentido, podemos conversar 15 minutos esta semana? Sou menor de idade e meus responsáveis acompanham as negociações — o contato deles é [contato].

Obrigado(a),
[seu nome] · [portfólio]
:::

:::msg E-mail Envio de proposta após a conversa
Assunto: Proposta — [serviço] para a [empresa]

Olá, [nome]! Obrigado(a) pela conversa de hoje.

Conforme combinamos, segue a proposta em anexo, com o escopo, o prazo e os valores dos pacotes. Resumindo: [resumo em uma frase].

A proposta é válida por 7 dias. Se tiver qualquer dúvida, é só me chamar.

[seu nome]
:::

:::warn Respeite o "não"
Envie no máximo uma mensagem de acompanhamento. Insistência vira incômodo, prejudica sua reputação e pode ser considerada spam. Um "agora não" educado hoje pode virar um cliente daqui a seis meses.
:::

## A conversa de diagnóstico

Quando o cliente responder, **pergunte mais do que fala**. Use estas perguntas:

- Qual é o principal objetivo agora (mais clientes, mais organização, parecer mais profissional)?
- Quem é o cliente típico de vocês?
- O que já tentaram e não funcionou?
- Existe algum prazo importante (inauguração, data comemorativa)?
- Quem aprova o trabalho?
- Qual faixa de investimento faz sentido para vocês?

## Proposta simples e profissional

:::proposal Estrutura de proposta em uma página
**1. Contexto:** o que você entendeu do negócio e do problema.

**2. Objetivo:** o resultado que o trabalho busca.

**3. Escopo:** exatamente o que será entregue (quantidades, formatos, páginas).

**4. Fora do escopo:** o que não está incluído.

**5. Prazo:** datas de cada etapa.

**6. Investimento:** valor, forma e datas de pagamento (ex.: 50% na aprovação, 50% na entrega).

**7. Revisões:** quantas rodadas de ajuste estão incluídas.

**8. Próximo passo:** como aprovar (responder "aprovado" por escrito, assinar).
:::

## Lidando com objeções

:::table Objeções comuns e como responder
| Objeção | O que pode estar por trás | Resposta possível |
|---|---|---|
| "Está caro." | Não ficou claro o valor ou o orçamento é menor | "Entendo. Posso ajustar o escopo para caber no orçamento: o pacote [menor] inclui [itens]." |
| "Vou pensar." | Dúvida não dita | "Claro! Ficou alguma dúvida sobre prazo, entrega ou pagamento que eu possa esclarecer?" |
| "Meu sobrinho faz." | Comparação com alternativa grátis | "Que bom que vocês têm ajuda! Se quiserem uma segunda opção com prazo e entrega definidos, fico à disposição." |
| "Você é muito novo(a)." | Medo de falta de compromisso | "Faz sentido. Por isso trabalho com proposta por escrito, prazos definidos e meus responsáveis acompanham tudo. Posso começar por um pacote menor de teste." |
:::

## Depois do primeiro "sim"

:::checklist Do sim à entrega
- [ ] Proposta aprovada por escrito (e-mail ou mensagem)
- [ ] Combinado formalizado com a participação do seu responsável
- [ ] Entrada recebida, quando prevista
- [ ] Materiais e acessos do cliente coletados
- [ ] Cronograma enviado com datas
- [ ] Entrega no prazo, com arquivos organizados
- [ ] Pedido de depoimento e autorização para portfólio
- [ ] Proposta de continuidade (pacote mensal ou próximo projeto)
:::

> O primeiro cliente não paga apenas pelo trabalho. Ele paga pela história que você vai contar para os próximos dez.
`,Ok=`:::hook
Muita gente sabe fazer um bom trabalho e mesmo assim não consegue viver dele. A diferença está nas coisas que ninguém posta: rotina, preço, organização do dinheiro, prazos e reputação. Este capítulo transforma uma habilidade em um pequeno negócio de verdade.
:::

## Rotina: escola primeiro, negócio em blocos

Para quem estuda, o maior risco não é falta de clientes — é falta de tempo. Organize o negócio em **blocos fixos** na semana, sem invadir estudo, sono e descanso.

:::table Exemplo de semana equilibrada (ilustrativo)
| Bloco | Quando | O que fazer |
|---|---|---|
| Produção | Terça e quinta, 2 h cada | Executar entregas dos clientes |
| Prospecção | Quarta, 1 h | Listar contatos e enviar abordagens |
| Estudo da habilidade | Sábado, 2 h | Tutoriais, referências, prática |
| Gestão | Domingo, 30 min | Planilha financeira, agenda da semana, follow-ups |
:::

:::tip Regra dos compromissos
Nunca aceite um prazo que caia em semana de provas sem folga. Diga a data real em que você consegue entregar. Clientes preferem um prazo mais longo cumprido a um prazo curto descumprido.
:::

## Portfólio vivo

Seu portfólio não é um arquivo que você faz uma vez. Atualize **a cada projeto**: troque o trabalho mais fraco pelo mais recente, acrescente o depoimento e, quando possível, o resultado ("o cliente passou a receber pedidos pelo site").

:::checklist Cada novo projeto no portfólio
- [ ] Autorização do cliente para mostrar
- [ ] Contexto: qual era o problema
- [ ] Solução: o que você fez e por quê
- [ ] Imagens de qualidade do resultado
- [ ] Depoimento curto do cliente
:::

## Como definir o preço

Preço não é chute. Use três referências e decida com consciência:

1. **Custo do seu tempo:** quantas horas o projeto leva × um valor por hora que faça sentido para você.
2. **Mercado:** quanto profissionais iniciantes cobram na sua região e nas plataformas (pesquise; não copie preço de agências grandes).
3. **Valor para o cliente:** quanto o trabalho ajuda o negócio dele a ganhar ou economizar.

:::money Fórmula prática para começar
**Preço mínimo = horas estimadas × valor da hora + custos (ferramentas, impressão, deslocamento).**
Depois, ajuste para cima conforme o valor percebido e a sua experiência. A cada 3 clientes satisfeitos, reavalie seus preços.
:::

### Pacotes em vez de preço avulso
Trabalhe com três opções (menor, principal e completa). O cliente compara opções suas, em vez de comparar você com outro profissional, e geralmente escolhe a do meio.

## Organização do dinheiro

Misturar o dinheiro do negócio com a mesada ou com os gastos pessoais é o erro mais comum. Separe desde o primeiro real.

- **Conta separada:** se for menor de idade, converse com seus responsáveis sobre uma conta para menores com acompanhamento deles, ou sobre os pagamentos serem recebidos em uma conta do responsável, com registro do que é seu.
- **Planilha simples:** data, cliente, serviço, valor, forma de pagamento, recebido (sim/não).
- **Recibos:** registre cada pagamento recebido; peça orientação aos responsáveis sobre a forma correta de formalização.

:::table Modelo de divisão do faturamento (hipotético)
| Destino | Porcentagem | Para quê |
|---|---|---|
| Reinvestimento | 30% | Ferramentas, cursos, equipamentos |
| Reserva | 20% | Meses mais fracos e imprevistos |
| Impostos e taxas | conforme a formalização | Pergunte a um contador quando o negócio crescer |
| Uso pessoal | o restante | Seus objetivos |
:::

*Divisão ilustrativa, não uma regra. O importante é decidir antes de gastar.*

## Reinvestimento inteligente

Reinvista no que **aumenta a sua capacidade de entregar ou de vender**, nesta ordem:

1. Aprender a habilidade principal com mais profundidade (cursos com bom histórico, livros, prática).
2. Ferramentas que economizam horas (só quando o uso justificar a assinatura).
3. Equipamentos que melhoram a qualidade (microfone, tripé, iluminação).
4. Divulgação do portfólio, quando você já tiver processo estável.

## Atendimento ao cliente

- **Responda em até 24 horas** em dias úteis, mesmo que seja "recebi, te respondo amanhã".
- **Combine tudo por escrito.** Depois de uma ligação, resuma por mensagem o que foi decidido.
- **Horário de atendimento:** defina e informe (ex.: segunda a sexta, das 14h às 19h).
- **Educação sempre**, inclusive quando o cliente estiver errado.

:::msg WhatsApp Resumo após uma reunião
Oi, [nome]! Resumindo o que combinamos hoje: 1) [entrega 1]; 2) [entrega 2]; 3) prazo para [data]. Vou precisar de [material] até [data]. Se algo estiver diferente do que você entendeu, me avisa, por favor!
:::

## Prazos e entrega

Use um processo fixo para cada projeto:

:::flow
- Briefing
- Proposta aprovada
- Cronograma
- Primeira versão
- Ajustes combinados
- Entrega final organizada
:::

- **Margem de segurança:** se você acha que leva 5 dias, prometa 7.
- **Avise atrasos antes do prazo**, nunca depois.
- **Entrega organizada:** arquivos com nomes claros, versões finais e instruções de uso.

## Reputação

Reputação é o que dizem sobre você quando você não está presente. Ela é construída com:

- Cumprir prazos.
- Dizer "não sei, vou pesquisar" em vez de inventar.
- Pedir depoimentos e indicações depois de uma entrega bem-sucedida.
- Resolver problemas sem culpar o cliente.

:::msg WhatsApp Pedido de depoimento
Oi, [nome]! Que bom que gostou do resultado. Você poderia me mandar duas ou três frases sobre como foi trabalhar comigo? Vou usar no meu portfólio (só com a sua autorização). E se conhecer alguém que precise de [serviço], ficarei muito grato(a) pela indicação!
:::

## Clientes recorrentes

Um cliente mensal vale mais do que vários projetos avulsos, porque reduz o tempo gasto com prospecção e torna a renda previsível.

- Ofereça um plano de continuidade **no momento da entrega**, quando a satisfação está alta.
- Defina claramente o que o plano inclui por mês.
- Envie um relatório mensal curto com o que foi feito.
- Reveja o escopo a cada 3 meses.

## Metas financeiras com os pés no chão

Metas ajudam a decidir quantos clientes você precisa e quanto tempo isso exige. Veja um exemplo **totalmente hipotético** de evolução ao longo de um ano, com um serviço de pacote mensal:

:::table Metas financeiras hipotéticas (ilustrativas, não são promessa)
| Fase | Período | Meta de clientes | Valor médio (hipotético) | Faturamento mensal hipotético | Foco |
|---|---|---|---|---|---|
| Aprender | Meses 1–2 | 0 a 1 | R$ 300 | R$ 0 – 300 | Portfólio e primeiras abordagens |
| Validar | Meses 3–4 | 2 | R$ 400 | R$ 800 | Processo de entrega e depoimentos |
| Organizar | Meses 5–8 | 3 a 4 | R$ 500 | R$ 1.500 – 2.000 | Recorrência e preços revisados |
| Crescer | Meses 9–12 | 4 a 5 | R$ 650 | R$ 2.600 – 3.250 | Nicho, indicações e parcerias |
:::

:::chart R$ Evolução hipotética do faturamento mensal (ponto médio de cada fase)
- Aprender | 150 | R$ 150
- Validar | 800 | R$ 800
- Organizar | 1750 | R$ 1.750
- Crescer | 2925 | R$ 2.925
> Simulação ilustrativa para planejar tempo e esforço. Resultados reais dependem da habilidade, da região, do nicho, do tempo disponível e de muitos outros fatores — e podem ser maiores ou menores.
:::

:::warn Meta não é promessa
Use metas para planejar, não para se cobrar de forma exagerada. Se a meta exigir mais horas do que a sua rotina de estudos permite, ajuste a meta — não a escola.
:::

> Talento faz o primeiro trabalho dar certo. Organização faz o décimo, o centésimo e o milésimo.
`,Vk=`:::hook
Ter menos de 18 anos não impede você de aprender, criar e prestar pequenos serviços. Mas muda **como** você faz isso: contratos, contas, pagamentos e cadastros precisam da participação dos seus pais ou responsáveis. Fazer do jeito certo protege você, a sua família e os seus clientes.
:::

:::warn Este capítulo não é consultoria jurídica
As informações abaixo resumem regras gerais da legislação brasileira, com links para as fontes oficiais. Cada situação pode ter detalhes próprios. Em caso de dúvida, procure orientação de um advogado, de um contador, da Defensoria Pública ou do Sebrae. Leis e regras das plataformas mudam: confira sempre a versão atual.
:::

## O que a lei diz sobre a sua idade

O **Código Civil** (Lei 10.406/2002) divide a capacidade para praticar atos da vida civil — como assinar contratos, abrir contas e assumir obrigações — em faixas de idade:

:::table Capacidade civil por idade (Código Civil, arts. 3º a 5º)
| Idade | Situação jurídica | Na prática |
|---|---|---|
| Menos de 16 anos | Absolutamente incapaz (art. 3º) | Os pais ou responsáveis **representam** você: são eles que fecham contratos e fazem cadastros em seu nome. |
| 16 e 17 anos | Relativamente incapaz (art. 4º, I) | Você pode participar dos atos, mas precisa ser **assistido** pelos pais ou responsáveis. |
| 18 anos | Capacidade plena (art. 5º) | Você responde sozinho pelos seus atos civis. |
:::

### Emancipação
O parágrafo único do art. 5º do Código Civil prevê situações em que a incapacidade termina antes dos 18 anos. Entre elas:

- **Concessão dos pais**, por instrumento público (em cartório), para quem tem **16 anos completos**.
- **Estabelecimento civil ou comercial** ou **relação de emprego** que garanta ao jovem de 16 anos completos **economia própria**.
- Casamento, emprego público efetivo e colação de grau em curso superior.

:::legal Emancipação é decisão séria
A emancipação é, em regra, **irrevogável** e faz você responder sozinho por contratos e dívidas. Não é um "atalho" para abrir conta ou cadastro em plataforma. Discuta com sua família e, se for o caso, com um advogado.
:::

## Trabalho e idade

A **Constituição Federal** (art. 7º, XXXIII) proíbe:

- trabalho noturno, perigoso ou insalubre a menores de **18 anos**;
- qualquer trabalho a menores de **16 anos**, salvo na condição de **aprendiz**, a partir dos **14 anos**.

O **Estatuto da Criança e do Adolescente** (ECA, Lei 8.069/1990) e a **CLT** reforçam a proteção ao adolescente que trabalha, com prioridade para a escola e para o desenvolvimento.

### O que isso significa para os projetos deste livro
- Os capítulos tratam de **aprender habilidades e prestar pequenos serviços com acompanhamento da família**, não de emprego com horário fixo.
- Para quem tem **menos de 16 anos**, o foco deve ser **aprender, montar portfólio e fazer projetos pontuais com os responsáveis à frente** de qualquer negociação e recebimento.
- Em qualquer idade, a atividade **não pode prejudicar os estudos**, a saúde, o descanso ou a convivência familiar, nem acontecer à noite em horários incompatíveis.
- Se surgir uma proposta com cara de emprego (horário fixo, subordinação, salário), busque orientação: pode haver regras específicas, como as do contrato de aprendizagem.

## Posso abrir um CNPJ ou ser MEI?

Segundo o Portal do Empreendedor do Governo Federal e o Sebrae, para ser **Microempreendedor Individual (MEI)** é preciso ter **18 anos ou mais**, ou ter entre **16 e 17 anos e ser emancipado**.

Enquanto você não puder ou não quiser formalizar:

- os serviços podem ser **contratados e recebidos pelos seus responsáveis**, com registro claro do que é seu;
- quando a atividade crescer, procure um **contador** ou o **Sebrae** para entender a melhor forma de formalização da família ou sua, quando atingir a idade.

:::tip Converse com quem entende
O Sebrae oferece orientação gratuita para quem quer empreender, inclusive conteúdos para jovens. É um bom primeiro passo antes de qualquer decisão sobre CNPJ.
:::

## Plataformas, contas e pagamentos

Quase todas as plataformas digitais têm **idade mínima** nos termos de uso. Em geral:

- **Redes sociais** como Instagram e TikTok exigem, nos termos, pelo menos **13 anos** para criar conta.
- **Programas de monetização** costumam exigir **18 anos**. O YouTube, por exemplo, exige que o criador tenha 18 anos ou mais para ter conta própria no AdSense, ou que use uma conta do AdSense do **pai, mãe ou responsável legal**. O programa de recompensas para criadores do TikTok exige 18 anos ou mais.
- **Programas de afiliados e plataformas de venda** geralmente exigem cadastro de pessoa maior e plenamente capaz. Leia os termos de cada um.
- **Plataformas de freelancer** normalmente exigem maioridade.
- **Contas bancárias** para menores existem em diversas instituições, sempre com participação do responsável.

:::legal Nunca minta a sua idade
Informar idade falsa viola os termos das plataformas e pode resultar em **bloqueio da conta, perda de pagamentos e de todo o conteúdo**. O caminho correto é usar os recursos oficiais para menores ou a conta do responsável legal, com transparência.
:::

### ECA Digital
A **Lei 15.211/2025**, conhecida como **ECA Digital** (Estatuto Digital da Criança e do Adolescente), entrou em vigor em **17 de março de 2026** e cria obrigações para plataformas digitais na proteção de crianças e adolescentes on-line. Na prática, você pode notar mais verificações de idade, configurações mais protetivas e ferramentas de supervisão para os pais. Encare isso como proteção, não como obstáculo.

## Como envolver seus pais ou responsáveis

Seus responsáveis não são um obstáculo: são seus **sócios de confiança** nesta fase. Envolvê-los desde o início torna tudo mais seguro e passa credibilidade para os clientes.

:::checklist Conversa com a família antes de começar
- [ ] Explicar qual serviço você quer oferecer e para quem
- [ ] Combinar quanto tempo por semana será dedicado, sem prejudicar a escola
- [ ] Definir quem vai negociar, assinar e receber os pagamentos
- [ ] Combinar como o dinheiro será registrado e usado
- [ ] Definir regras de privacidade nas redes (o que pode e o que não pode aparecer)
- [ ] Combinar que reuniões presenciais com clientes desconhecidos terão um adulto junto
- [ ] Ler juntos os termos das plataformas que você quer usar
:::

### Papel de cada um

:::table Divisão de responsabilidades sugerida
| Você | Seus responsáveis |
|---|---|
| Estudar a habilidade e montar o portfólio | Aprovar o tipo de serviço e os clientes |
| Fazer a prospecção com cuidado | Participar das negociações e da aprovação das propostas |
| Executar e entregar o trabalho | Assinar contratos e acordos, ou assistir você neles |
| Organizar a planilha financeira | Receber pagamentos ou acompanhar a sua conta |
| Atender o cliente com educação | Orientar sobre formalização e impostos quando crescer |
:::

## Contratos e acordos

Mesmo trabalhos pequenos merecem um combinado **por escrito**: uma proposta aprovada por e-mail ou mensagem já ajuda muito. Para valores maiores, um contrato simples.

- Para menores de 16 anos, o acordo deve ser feito **pelos responsáveis**, em seu nome.
- Para quem tem 16 ou 17 anos, você pode participar, **com assistência dos responsáveis**.
- Inclua: escopo, prazos, valor, forma de pagamento, número de revisões e quem é dono dos arquivos finais.

## Publicidade, direitos e dados

- **Publicidade:** o Código de Defesa do Consumidor (Lei 8.078/1990) proíbe publicidade enganosa e exige que a publicidade seja facilmente identificada. O CONAR atualizou em 2026 o guia de publicidade por influenciadores digitais; sinalize parcerias com #publi ou #publicidade.
- **Direito autoral:** use apenas imagens, músicas, fontes e vídeos com licença adequada (Lei 9.610/1998).
- **Imagem de pessoas:** peça autorização antes de publicar fotos ou vídeos de clientes, colegas ou desconhecidos.
- **Dados pessoais:** a LGPD (Lei 13.709/2018) se aplica a quem trata dados de outras pessoas. O art. 14 trata especificamente de dados de crianças e adolescentes, que devem ser tratados no seu melhor interesse.

## Segurança em primeiro lugar

:::checklist Regras de segurança on-line
- [ ] Nunca compartilhe endereço, escola, rotina ou documentos com clientes desconhecidos
- [ ] Use um e-mail e um número de contato profissional, com acompanhamento da família
- [ ] Desconfie de propostas boas demais, pedidos de pagamento antecipado ou de dados bancários
- [ ] Nunca envie fotos pessoais ou converse sobre assuntos íntimos com "clientes"
- [ ] Reuniões presenciais só em locais públicos ou comerciais e com um adulto responsável
- [ ] Ao sentir qualquer desconforto, pare a conversa e conte a um adulto de confiança
:::

:::warn Golpes e situações de risco
Se alguém oferecer dinheiro em troca de fotos, pedir segredo dos seus pais ou fizer ameaças, **interrompa o contato, guarde as provas e conte imediatamente a um adulto de confiança**. Denúncias podem ser feitas pelo Disque 100 (Direitos Humanos) e pela SaferNet Brasil.
:::

## Fontes oficiais e confiáveis

:::sources
- [Constituição Federal — art. 7º, XXXIII](https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm) | Proibição de trabalho a menores de 16 anos, salvo aprendiz a partir de 14, e de trabalho noturno, perigoso ou insalubre a menores de 18.
- [Código Civil — Lei 10.406/2002](https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm) | Arts. 3º a 5º: capacidade civil por idade e hipóteses de emancipação.
- [Estatuto da Criança e do Adolescente — Lei 8.069/1990](https://www.planalto.gov.br/ccivil_03/leis/l8069.htm) | Direitos de crianças e adolescentes, incluindo a proteção no trabalho.
- [Lei Geral de Proteção de Dados — Lei 13.709/2018](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) | Regras para tratamento de dados pessoais; art. 14 sobre crianças e adolescentes.
- [Código de Defesa do Consumidor — Lei 8.078/1990](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm) | Publicidade enganosa, identificação da publicidade e direito de arrependimento (art. 49).
- [Lei de Direitos Autorais — Lei 9.610/1998](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm) | Proteção de obras como imagens, músicas e textos.
- [ECA Digital — Lei 15.211/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15211.htm) | Proteção de crianças e adolescentes em ambientes digitais; em vigor desde 17/03/2026.
- [Portal do Empreendedor — gov.br](https://www.gov.br/empresas-e-negocios/pt-br/empreendedor) | Requisitos para se tornar MEI, incluindo idade mínima.
- [Sebrae](https://sebrae.com.br) | Orientação gratuita sobre empreendedorismo e formalização.
- [CONAR](https://www.conar.org.br) | Código de autorregulamentação publicitária e guia de publicidade por influenciadores digitais.
- [Ajuda do YouTube — Programa de Parcerias](https://support.google.com/youtube/answer/72851) | Requisitos de idade e de AdSense para monetização.
- [Central de Ajuda do TikTok](https://support.tiktok.com/pt_BR) | Regras de idade e de programas para criadores.
- [SaferNet Brasil](https://new.safernet.org.br) | Orientação e canal de denúncia sobre crimes e violações na internet.
:::

> A sua idade não é um limite para começar. É um motivo para começar do jeito certo — com quem quer o seu bem ao seu lado.
`,Ik=`:::hook
Ler sobre oportunidades é fácil. O que separa quem fica só na vontade de quem começa de verdade é um plano com tarefas pequenas e diárias. Aqui estão 30 dias, em quatro semanas, para sair do zero até as primeiras propostas enviadas — e, com sorte e esforço, o primeiro cliente.
:::

## Antes de começar

O plano funciona para **qualquer uma das 10 ideias**. Escolha **uma** (no máximo duas complementares) e siga até o fim. Reserve de 1 a 2 horas por dia, nos dias combinados com a sua família, sem prejudicar a escola.

:::checklist Dia zero: preparação
- [ ] Escolhi uma ideia principal usando o mapa do capítulo de comparação
- [ ] Conversei com meus responsáveis e combinamos regras, horários e papéis
- [ ] Separei um caderno ou documento só para o projeto
- [ ] Defini o horário fixo de trabalho na semana
:::

:::stats
- 4 | semanas
- 30 | tarefas diárias
- 5 | peças de portfólio
- 30 | contatos prospectados
:::

## Semana 1 — Fundação

**Objetivo:** escolher o nicho, aprender o essencial da ferramenta principal e entender o cliente.

:::days
- Dia 1 | Releia o capítulo da sua ideia e escreva em uma frase: "Eu ajudo [público] a [resultado] com [serviço]".
- Dia 2 | Pesquise 20 referências de trabalhos excelentes no seu nicho e salve numa pasta.
- Dia 3 | Crie conta na ferramenta principal e conclua o tutorial oficial de iniciante.
- Dia 4 | Reproduza do zero uma das referências salvas, para treinar a técnica.
- Dia 5 | Liste 10 problemas que o seu público tem e que o seu serviço resolve.
- Dia 6 | Faça um segundo exercício de técnica, mais difícil que o primeiro.
- Dia 7 | Revisão da semana: o que aprendeu, o que foi difícil, o que precisa treinar mais.
:::

:::tip Não pule a revisão
Os dias de revisão parecem "dias livres", mas são os que evitam que você repita os mesmos erros por semanas.
:::

## Semana 2 — Portfólio

**Objetivo:** criar de 3 a 5 peças que mostrem resultado para o seu público.

:::days
- Dia 8 | Invente uma marca fictícia do seu nicho com um problema claro e comece o projeto 1.
- Dia 9 | Finalize o projeto 1 e escreva o estudo de caso: problema, solução, resultado esperado.
- Dia 10 | Faça o projeto 2, de outro tipo de cliente dentro do nicho.
- Dia 11 | Faça um "antes e depois" de algo público (sem publicar como trabalho contratado).
- Dia 12 | Faça o projeto 3 ou um projeto real para alguém próximo, com autorização.
- Dia 13 | Monte o portfólio em um único link (Behance, Notion, site simples ou PDF).
- Dia 14 | Peça a 3 pessoas que avaliem o portfólio e ajuste o que ficou confuso.
:::

## Semana 3 — Oferta e prospecção

**Objetivo:** definir pacotes, montar a lista de prospecção e enviar as primeiras abordagens.

:::days
- Dia 15 | Defina 3 pacotes (menor, principal e completo) com escopo, prazo e preço.
- Dia 16 | Escreva o modelo de proposta em uma página e o checklist de entrega.
- Dia 17 | Monte a planilha de prospecção com 30 contatos e o problema observado em cada um.
- Dia 18 | Prepare amostras rápidas para os 5 contatos mais promissores.
- Dia 19 | Envie as 5 primeiras abordagens personalizadas (capítulo Primeiros clientes).
- Dia 20 | Envie mais 10 abordagens e registre tudo na planilha.
- Dia 21 | Revisão: quem respondeu? Qual mensagem funcionou melhor? Ajuste o texto.
:::

:::warn Envolva seus responsáveis agora
Se alguém pedir proposta ou reunião, combine com seus pais ou responsáveis antes de responder com valores e prazos. Eles devem participar da negociação e do recebimento.
:::

## Semana 4 — Conversas, proposta e primeira entrega

**Objetivo:** transformar respostas em conversas, conversas em propostas e propostas em trabalho.

:::days
- Dia 22 | Faça follow-up educado com quem não respondeu (uma única mensagem).
- Dia 23 | Envie mais 10 abordagens para novos contatos.
- Dia 24 | Faça as conversas de diagnóstico com quem respondeu, usando as perguntas do capítulo de clientes.
- Dia 25 | Envie propostas personalizadas para os interessados.
- Dia 26 | Trate as objeções e, se necessário, ofereça o pacote menor de teste.
- Dia 27 | Com uma proposta aprovada: colete materiais, envie o cronograma e comece. Sem aprovação: faça mais um projeto de portfólio e 10 novas abordagens.
- Dia 28 | Trabalhe na entrega ou melhore o portfólio com base nos feedbacks recebidos.
- Dia 29 | Organize a planilha financeira e a agenda do próximo mês.
- Dia 30 | Revisão final: resultados, aprendizados e metas dos próximos 30 dias.
:::

## Como medir o seu mês

Não meça o primeiro mês só pelo dinheiro. Meça pelo que está sob o seu controle:

:::table Painel do mês (preencha no dia 30)
| Indicador | Meta sugerida | Seu resultado |
|---|---|---|
| Peças de portfólio | 3 a 5 | |
| Contatos prospectados | 30 | |
| Respostas recebidas | — | |
| Conversas de diagnóstico | 2 a 5 | |
| Propostas enviadas | 1 a 3 | |
| Clientes fechados | 0 a 1 | |
:::

:::pro Se ninguém fechar no primeiro mês
É normal. Repita as semanas 3 e 4 com mais 30 contatos, mudando uma coisa de cada vez: o nicho, a mensagem ou a amostra. Quem repete o ciclo três vezes, ajustando com base nas respostas, aprende mais do que qualquer curso pode ensinar.
:::

> Trinta dias não constroem uma carreira. Mas constroem a prova de que você é capaz de começar — e isso muda tudo.
`,_k=`:::hook
Todo mercado tem o seu vocabulário. Entender esses termos faz você conversar com clientes de igual para igual — e evita aquele silêncio constrangedor quando alguém pergunta "qual é o seu CTA?".
:::

## Negócios e vendas

- **Briefing:** documento ou conversa inicial com as informações do projeto: objetivo, público, prazo, referências e restrições.
- **Escopo:** o que exatamente será entregue em um projeto. O que está fora do escopo deve ser cobrado à parte.
- **Proposta comercial:** documento com contexto, entregas, prazo, valor e condições de pagamento.
- **Pacote:** conjunto fechado de entregas com preço definido (ex.: "8 vídeos por mês").
- **Recorrência:** quando o cliente paga todo mês por um serviço contínuo.
- **Ticket médio:** valor médio que cada cliente paga.
- **Follow-up:** mensagem de acompanhamento depois de uma abordagem ou proposta.
- **Prospecção:** busca ativa por potenciais clientes.
- **Lead:** pessoa ou empresa que demonstrou interesse e pode virar cliente.
- **Objeção:** motivo que o cliente apresenta para não comprar ("está caro", "vou pensar").
- **Portfólio:** conjunto de trabalhos que demonstram sua habilidade.
- **Estudo de caso:** apresentação de um projeto com problema, solução e resultado.
- **Upsell:** oferecer um serviço adicional ou um pacote maior a quem já é cliente.
- **Nicho:** segmento específico de público ou mercado (ex.: "clínicas odontológicas").
- **Margem:** o que sobra do preço depois de descontar os custos.

## Marketing e conteúdo

- **CTA (chamada para ação):** convite claro para o próximo passo ("Peça pelo WhatsApp", "Agende agora").
- **Gancho:** o início de um conteúdo, feito para prender a atenção nos primeiros segundos.
- **Criativo:** peça usada em anúncios (imagem, vídeo, carrossel).
- **Copywriting:** escrita persuasiva voltada para vendas e ação.
- **Engajamento:** interações com um conteúdo (curtidas, comentários, compartilhamentos, salvamentos).
- **Retenção:** quanto tempo as pessoas continuam assistindo a um vídeo.
- **Alcance:** número de pessoas diferentes que viram um conteúdo.
- **Tráfego pago:** visitas geradas por anúncios.
- **Gestor de tráfego:** profissional que configura e otimiza anúncios.
- **SEO:** conjunto de práticas para um site ou vídeo aparecer melhor nas buscas.
- **B-roll:** imagens de apoio inseridas em um vídeo para ilustrar a fala.
- **UGC (conteúdo gerado pelo usuário):** vídeos com estética de cliente real usando o produto.
- **Faceless:** conteúdo feito sem mostrar o rosto do criador.
- **Mídia kit:** apresentação de um criador para marcas, com público, números e formatos.
- **Link de afiliado:** link rastreado que identifica as vendas geradas por você.
- **Identidade visual:** conjunto de logotipo, cores, fontes e padrões gráficos de uma marca.

## Tecnologia

- **Domínio:** endereço de um site (ex.: \`suaempresa.com.br\`).
- **DNS:** sistema que aponta o domínio para o servidor onde o site está publicado.
- **Hospedagem:** serviço que mantém o site no ar.
- **Landing page:** página única focada em uma ação.
- **Responsivo:** site ou layout que se adapta bem a celulares, tablets e computadores.
- **CMS:** sistema que permite editar o conteúdo de um site sem programar.
- **API:** forma padronizada de um sistema enviar e receber dados de outro.
- **Webhook:** aviso automático que um sistema envia para outro quando algo acontece.
- **Gatilho (trigger):** evento que dá início a uma automação.
- **Prompt:** instrução escrita dada a uma ferramenta de inteligência artificial.
- **Template:** modelo pronto que pode ser reutilizado e adaptado.
- **Mockup:** simulação de como um design ficará aplicado (em uma tela, embalagem, camiseta).
- **Repositório:** local onde fica guardado o código de um projeto, com histórico de versões.

## Jurídico e financeiro

- **Capacidade civil:** aptidão para praticar sozinho atos da vida civil, como assinar contratos.
- **Responsável legal:** pais, mães ou tutores que representam ou assistem o menor de idade.
- **Emancipação:** antecipação da capacidade civil plena, nos casos previstos no Código Civil.
- **MEI:** Microempreendedor Individual, forma simplificada de formalização de pequenos negócios.
- **CNPJ:** cadastro nacional das empresas.
- **Contrato:** acordo entre partes que define direitos e obrigações.
- **Recibo:** documento que comprova o recebimento de um pagamento.
- **Direito autoral:** proteção legal de obras como textos, imagens, músicas e vídeos.
- **Licença de uso:** autorização que define como uma obra pode ser usada.
- **LGPD:** Lei Geral de Proteção de Dados, que regula o uso de dados pessoais no Brasil.
- **Publicidade velada:** publicidade disfarçada de conteúdo espontâneo — deve ser evitada; sinalize sempre.
- **Reserva de emergência:** dinheiro guardado para imprevistos e meses mais fracos.

> Vocabulário não substitui competência. Mas é o primeiro sinal, para o cliente, de que você sabe do que está falando.
`,Fk=`:::hook
Todas as ferramentas citadas no livro em um só lugar, organizadas por função e com links para os sites oficiais. Antes de assinar qualquer plano pago, comece pela versão gratuita e confira os termos de uso e a idade mínima de cada uma.
:::

:::info Sobre planos e preços
Ferramentas mudam de recursos, planos e preços com frequência. As descrições abaixo são gerais: confira sempre as informações atuais nos sites oficiais e leia os termos com seus responsáveis.
:::

## Design e identidade visual

:::tools
- [Canva](https://www.canva.com) | Design de posts, apresentações, documentos e vídeos simples, com recursos de IA. | Base para quase todos os capítulos; crie kits de marca por cliente.
- [Figma](https://www.figma.com) | Design de interfaces, identidades e layouts com controle preciso. | Ideal para design premium, sites e pitch decks.
- [Adobe Express](https://www.adobe.com/express/) | Criação rápida de peças gráficas e vídeos curtos. | Alternativa ao Canva com recursos da Adobe.
- [Google Fonts](https://fonts.google.com) | Biblioteca de fontes gratuitas com licença aberta. | Escolha fontes que o cliente também possa instalar.
- [Coolors](https://coolors.co) | Gerador e explorador de paletas de cores. | Teste combinações e contraste antes de definir a paleta.
:::

## Referências e pesquisa

:::tools
- [Pinterest](https://br.pinterest.com) | Buscador visual de ideias e referências. | Monte painéis de referência por projeto.
- [Behance](https://www.behance.net) | Rede de portfólios criativos da Adobe. | Estude projetos e publique o seu portfólio.
- [Biblioteca de Anúncios da Meta](https://www.facebook.com/ads/library) | Consulta pública de anúncios ativos no Facebook e Instagram. | Pesquise o que concorrentes do cliente estão anunciando.
- [TikTok Creative Center](https://ads.tiktok.com/business/creativecenter) | Tendências, anúncios de referência e músicas comerciais. | Inspire roteiros e criativos para vídeos curtos.
:::

## Sites e publicação

:::tools
- [Framer](https://www.framer.com) | Construtor visual de sites com animações. | Landing pages rápidas e bonitas.
- [Webflow](https://webflow.com) | Construtor profissional com CMS. | Sites institucionais com conteúdo editável.
- [WordPress](https://wordpress.org) | Plataforma de sites mais usada do mundo. | Quando o cliente precisa de muitos recursos prontos.
- [Lovable](https://lovable.dev) | Criação de sites e aplicações a partir de descrições em linguagem natural. | Protótipos rápidos, sempre revisados.
- [GitHub](https://github.com) | Hospedagem e versionamento de código. | Guarde e organize o código dos projetos.
- [Vercel](https://vercel.com) | Publicação de sites a partir do código. | Publique e atualize automaticamente a partir do GitHub.
- [PageSpeed Insights](https://pagespeed.web.dev) | Análise de velocidade e qualidade de páginas. | Mostre a melhoria antes e depois.
- [Google Search Console](https://search.google.com/search-console) | Desempenho de um site na busca do Google. | Acompanhe pesquisas que levam ao site.
:::

## Vídeo e áudio

:::tools
- [CapCut](https://www.capcut.com) | Edição de vídeos curtos com legendas automáticas. | Principal ferramenta para Reels, TikTok e Shorts.
- [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve) | Editor profissional gratuito para computador. | Correção de cor e áudio avançados.
- [Pixabay](https://pixabay.com) | Imagens, vídeos e músicas com licença gratuita. | Confira a licença de cada item.
:::

## Inteligência artificial

:::tools
- [ChatGPT](https://chatgpt.com) | Assistente de IA para texto, ideias, roteiros e imagens. | Brainstorm e rascunhos, sempre revisados.
- [Claude](https://claude.ai) | Assistente de IA para escrita, análise e organização. | Briefings, documentação e estrutura de campanhas.
- [Adobe Firefly](https://firefly.adobe.com) | Geração e edição de imagens com IA. | Cenários e expansão de imagens ao redor de produtos reais.
:::

## Redes sociais e negócios locais

:::tools
- [Meta Business Suite](https://business.facebook.com) | Gestão de Instagram e Facebook de empresas. | Agende posts e responda mensagens como colaborador.
- [Google Business Profile](https://www.google.com/business/) | Perfil da empresa no Google Maps e na Busca. | Fundamental para marketing local.
- [WhatsApp Business](https://business.whatsapp.com) | WhatsApp para empresas, com catálogo e respostas rápidas. | Organize o atendimento do cliente.
- [Instagram](https://www.instagram.com) | Rede de fotos, Reels e stories. | Canal principal de muitos negócios locais.
- [TikTok](https://www.tiktok.com) | Rede de vídeos curtos. | Conteúdo próprio, afiliados e clientes.
- [TikTok Studio](https://www.tiktok.com/tiktokstudio) | Painel de criadores do TikTok. | Métricas e publicação.
- [YouTube Studio](https://studio.youtube.com) | Painel de criadores do YouTube. | Análises de retenção e público.
:::

## Produtos digitais e afiliados

:::tools
- [Notion](https://www.notion.com) | Páginas e bancos de dados para organização. | Sistemas e modelos duplicáveis para vender.
- [Google Sheets](https://www.google.com/sheets/about/) | Planilhas on-line gratuitas. | Produtos digitais, controles e base de automações.
- [Google Forms](https://www.google.com/forms/about/) | Formulários gratuitos. | Pesquisas, validação e coleta de dados.
- [Hotmart](https://hotmart.com/pt-br) | Plataforma de venda de produtos digitais e afiliação. | Leia os termos e requisitos de cadastro com seus responsáveis.
- [Amazon Associados](https://associados.amazon.com.br) | Programa de afiliados da Amazon Brasil. | Leia o Contrato Operacional antes do cadastro.
:::

## Automações

:::tools
- [Make](https://www.make.com) | Automações visuais por cenários. | Primeiros fluxos sem código.
- [n8n](https://n8n.io) | Automação visual na nuvem ou em servidor próprio. | Fluxos complexos e com IA.
- [Zapier](https://zapier.com) | Automações com milhares de integrações prontas. | Conectar aplicativos populares rapidamente.
:::

## Apresentações

:::tools
- [PowerPoint](https://www.microsoft.com/microsoft-365/powerpoint) | Apresentações da Microsoft, com versão web gratuita. | Templates de marca com slide mestre.
- [Google Slides](https://www.google.com/slides/about/) | Apresentações on-line colaborativas. | Equipes que usam Google Workspace.
:::

## Orientação e informação oficial

:::tools
- [Sebrae](https://sebrae.com.br) | Orientação gratuita para empreendedores. | Antes de pensar em formalização.
- [Portal do Empreendedor](https://www.gov.br/empresas-e-negocios/pt-br/empreendedor) | Informações oficiais sobre MEI. | Requisitos, obrigações e formalização.
- [CONAR](https://www.conar.org.br) | Autorregulamentação publicitária. | Regras para sinalizar publicidade.
- [SaferNet Brasil](https://new.safernet.org.br) | Segurança na internet e canal de denúncias. | Em caso de golpes ou situações de risco.
:::

> Ferramenta boa não faz profissional bom. Mas profissional bom, com a ferramenta certa, entrega o dobro no mesmo tempo.
`,Bk=e=>e.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/(^-|-$)/g,""),zt=e=>e.split("|").map(t=>t.trim());function zm(e){const t=e.filter(a=>a.trim().startsWith("|")).map(a=>zt(a.trim().replace(/^\||\|$/g,""))),o=t[0]??[],n=t.slice(1).filter(a=>!a.every(s=>/^:?-{2,}:?$/.test(s)));return{head:o,rows:n}}function us(e){const t=e.replace(/\r/g,"").split(`
`),o=[];let n=0,a=[];const s=()=>{a.length&&(o.push({t:"p",text:a.join(" ")}),a=[])};for(;n<t.length;){const i=t[n].trim();if(i.startsWith(":::")){s();const l=i.slice(3).trim(),[u,...d]=l.split(/\s+/),p=d.join(" "),m=[];for(n++;n<t.length&&t[n].trim()!==":::";)m.push(t[n]),n++;n++;const v=m.map(y=>y.trim()).filter(Boolean),x=v.filter(y=>/^(-|\d+\.)\s/.test(y)).map(y=>y.replace(/^(-|\d+\.)\s+/,""));switch(u){case"hook":o.push({t:"hook",text:v.join(" ")});break;case"tip":case"warn":case"info":case"pro":case"legal":case"money":o.push({t:"callout",kind:u,title:p,body:us(m.join(`
`))});break;case"tools":o.push({t:"tools",items:x.map(y=>{const[b,h="",f=""]=zt(y),g=b.match(/\[(.+?)\]\((.+?)\)/);return{name:g?g[1]:b,url:g?g[2]:"",what:h,how:f}})});break;case"steps":o.push({t:"steps",items:x.map(y=>{const[b,...h]=zt(y);return{title:b,text:h.join(" | ")}})});break;case"flow":o.push({t:"flow",items:x});break;case"days":o.push({t:"days",items:x.map(y=>{const[b,...h]=zt(y);return{day:b,task:h.join(" | ")}})});break;case"msg":{const[y,...b]=p.split(" ");o.push({t:"msg",channel:y,title:b.join(" "),text:m.join(`
`).trim()});break}case"case":o.push({t:"case",title:p,body:us(m.join(`
`))});break;case"proposal":o.push({t:"proposal",title:p,body:us(m.join(`
`))});break;case"price":{const y=v.find(b=>b.startsWith("> "));o.push({t:"price",note:y==null?void 0:y.slice(2),items:x.map(b=>{const[h,f="",g="",w]=zt(b);return{name:h,desc:f,price:g,tag:w}})});break}case"table":{const y=zm(v);o.push({t:"table",head:y.head,rows:y.rows,caption:p||void 0});break}case"chart":{const[y,...b]=p.split(" "),h=v.find(f=>f.startsWith("> "));o.push({t:"chart",unit:y,title:b.join(" "),note:h==null?void 0:h.slice(2),items:x.map(f=>{const[g,w,k]=zt(f);return{label:g,value:Number(w),display:k??w}})});break}case"stats":o.push({t:"stats",items:x.map(y=>{const[b,h]=zt(y),f=b.match(/^([^\d]*)([\d.,]+)(.*)$/);return{prefix:(f==null?void 0:f[1])??"",value:Number(((f==null?void 0:f[2])??"0").replace(/\./g,"").replace(",",".")),suffix:(f==null?void 0:f[3])??"",label:h}})});break;case"checklist":o.push({t:"checklist",title:p||void 0,items:v.map(y=>y.replace(/^-\s+(\[ \]\s+)?/,""))});break;case"compare":o.push({t:"compare"});break;case"sources":o.push({t:"sources",items:x.map(y=>{const[b,h=""]=zt(y),f=b.match(/\[(.+?)\]\((.+?)\)/);return{name:f?f[1]:b,url:f?f[2]:"",note:h}})});break;default:o.push({t:"p",text:v.join(" ")})}continue}if(!i){s(),n++;continue}if(i.startsWith("## ")){s();const l=i.slice(3).trim();o.push({t:"section",id:Bk(l),title:l}),n++;continue}if(i.startsWith("### ")){s(),o.push({t:"h3",text:i.slice(4).trim()}),n++;continue}if(i.startsWith("> ")){s(),o.push({t:"quote",text:i.slice(2).trim()}),n++;continue}if(i.startsWith("|")){s();const l=[];for(;n<t.length&&t[n].trim().startsWith("|");)l.push(t[n]),n++;const u=zm(l);o.push({t:"table",head:u.head,rows:u.rows});continue}if(/^- \[ \]\s/.test(i)){s();const l=[];for(;n<t.length&&/^- \[ \]\s/.test(t[n].trim());)l.push(t[n].trim().slice(6)),n++;o.push({t:"checklist",items:l});continue}if(/^(-|\d+\.)\s/.test(i)){s();const l=/^\d+\./.test(i),u=[];for(;n<t.length&&/^(-|\d+\.)\s/.test(t[n].trim());)u.push(t[n].trim().replace(/^(-|\d+\.)\s+/,"")),n++;o.push({t:"list",items:u,ordered:l});continue}a.push(i),n++}return s(),o}const Uk=e=>e.replace(/[:#>|*\[\]()`-]/g," ").split(/\s+/).filter(t=>t.length>1).length,$k=Object.assign({"./00-introducao.md":Sk,"./01-mapa.md":Pk,"./10-design.md":jk,"./11-sites.md":Ek,"./12-videos.md":Ak,"./13-criativos.md":qk,"./14-marketing.md":Tk,"./15-afiliados.md":zk,"./16-produtos.md":Mk,"./17-automacoes.md":Nk,"./18-conteudo.md":Rk,"./19-apresentacoes.md":Dk,"./20-clientes.md":Lk,"./21-negocio.md":Ok,"./30-menor.md":Vk,"./40-plano.md":Ik,"./50-glossario.md":_k,"./51-ferramentas.md":Fk}),Wk=e=>$k[`./${e}.md`]??`## Conteúdo não encontrado

Arquivo ${e}.md ausente.`,Gk=[{slug:"introducao",kind:"intro",label:"Introdução",title:"A geração que transforma habilidade em renda",subtitle:"Por que 2026 é um ótimo momento para começar — e por que dinheiro rápido é a pergunta errada.",icon:"Sparkles",file:"00-introducao"},{slug:"mapa",kind:"map",label:"Mapa",title:"O mapa das 10 oportunidades",subtitle:"Compare custo, dificuldade, tempo de preparo e potencial de cada caminho antes de escolher o seu.",icon:"LayoutGrid",file:"01-mapa"},{slug:"design-premium",kind:"idea",ideaNo:1,label:"Ideia 01",title:"Design premium para empresas com alto orçamento",subtitle:"Identidade visual, branding e materiais para quem investe pesado em imagem.",icon:"Palette",file:"10-design"},{slug:"sites",kind:"idea",ideaNo:2,label:"Ideia 02",title:"Criação de sites para empresas",subtitle:"Presença digital profissional para negócios que ainda dependem só do Instagram.",icon:"MonitorSmartphone",file:"11-sites"},{slug:"videos-curtos",kind:"idea",ideaNo:3,label:"Ideia 03",title:"Edição profissional de vídeos curtos",subtitle:"Reels, TikToks e Shorts com ritmo, legenda e retenção — vendidos em pacotes mensais.",icon:"Clapperboard",file:"12-videos"},{slug:"criativos-ia",kind:"idea",ideaNo:4,label:"Ideia 04",title:"Agência de criativos publicitários com IA",subtitle:"Produção rápida de anúncios com inteligência artificial — e direção criativa de verdade.",icon:"Wand2",file:"13-criativos"},{slug:"marketing-local",kind:"idea",ideaNo:5,label:"Ideia 05",title:"Marketing digital para negócios locais",subtitle:"Instagram, Google e conteúdo para a padaria, a clínica e a loja do seu bairro.",icon:"Store",file:"14-marketing"},{slug:"afiliados",kind:"idea",ideaNo:6,label:"Ideia 06",title:"Marketing de afiliados e distribuição inteligente",subtitle:"Comissões por recomendação — construídas com tráfego, confiança e transparência.",icon:"Share2",file:"15-afiliados"},{slug:"produtos-digitais",kind:"idea",ideaNo:7,label:"Ideia 07",title:"Venda de produtos digitais",subtitle:"Templates, planilhas e materiais que resolvem um problema específico — e vendem enquanto você dorme.",icon:"Package",file:"16-produtos"},{slug:"automacoes",kind:"idea",ideaNo:8,label:"Ideia 08",title:"Automações e soluções com inteligência artificial",subtitle:"Horas devolvidas para pequenas empresas — com testes, documentação e cuidado com dados.",icon:"Workflow",file:"17-automacoes"},{slug:"conteudo",kind:"idea",ideaNo:9,label:"Ideia 09",title:"Criação de conteúdo e construção de audiência",subtitle:"Um nicho, um posicionamento e um calendário — o ativo que fica com você.",icon:"Radio",file:"18-conteudo"},{slug:"apresentacoes",kind:"idea",ideaNo:10,label:"Ideia 10",title:"Apresentações e comunicação visual para empresas",subtitle:"Pitch decks, propostas e relatórios que transformam informação confusa em decisão.",icon:"Presentation",file:"19-apresentacoes"},{slug:"primeiros-clientes",kind:"extra",label:"Extra 01",title:"Como conseguir os primeiros clientes",subtitle:"Prospecção profissional: lista, diagnóstico, abordagem, demonstração e fechamento.",icon:"Target",file:"20-clientes"},{slug:"habilidade-em-negocio",kind:"extra",label:"Extra 02",title:"Como transformar uma habilidade em um negócio",subtitle:"Rotina, portfólio, preço, dinheiro, entrega, reputação e contratos recorrentes.",icon:"Briefcase",file:"21-negocio"},{slug:"menor-de-idade",kind:"special",label:"Especial",title:"Empreender sendo menor de idade",subtitle:"O que a lei brasileira permite, o papel dos responsáveis e como receber com segurança.",icon:"ShieldCheck",file:"30-menor"},{slug:"plano-30-dias",kind:"plan",label:"Plano final",title:"Seu plano de 30 dias",subtitle:"Quatro semanas, uma tarefa por dia: da escolha da ideia à organização dos próximos passos.",icon:"CalendarCheck",file:"40-plano"},{slug:"glossario",kind:"ref",label:"Referência",title:"Glossário de negócios",subtitle:"Os termos que aparecem em propostas, reuniões e plataformas — explicados sem enrolação.",icon:"BookA",file:"50-glossario"},{slug:"ferramentas",kind:"ref",label:"Referência",title:"Guia de ferramentas",subtitle:"Todos os aplicativos e sites citados, com links oficiais e para que serve cada um.",icon:"Wrench",file:"51-ferramentas"}],le=Gk.map(e=>{const t=Wk(e.file);return{...e,blocks:us(t),minutes:Math.max(2,Math.round(Uk(t)/210))}}),Ig=e=>le.find(t=>t.slug===e),Mm=le.filter(e=>e.kind==="idea"),Hk=[{slug:"design-premium",custo:"R$ 0 – 100",custoNota:1,dificuldade:3,preparo:"3 a 6 semanas",recorrencia:3,equipamento:"Computador",crescimento:5},{slug:"sites",custo:"R$ 0 – 150",custoNota:1,dificuldade:4,preparo:"4 a 8 semanas",recorrencia:4,equipamento:"Computador",crescimento:5},{slug:"videos-curtos",custo:"R$ 0",custoNota:1,dificuldade:2,preparo:"1 a 3 semanas",recorrencia:5,equipamento:"Celular (computador ajuda)",crescimento:4},{slug:"criativos-ia",custo:"R$ 0 – 120/mês",custoNota:2,dificuldade:3,preparo:"2 a 4 semanas",recorrencia:4,equipamento:"Computador",crescimento:4},{slug:"marketing-local",custo:"R$ 0",custoNota:1,dificuldade:2,preparo:"1 a 3 semanas",recorrencia:5,equipamento:"Celular",crescimento:4},{slug:"afiliados",custo:"R$ 0",custoNota:1,dificuldade:3,preparo:"Contínuo (3+ meses)",recorrencia:3,equipamento:"Celular",crescimento:4},{slug:"produtos-digitais",custo:"R$ 0 – 50",custoNota:1,dificuldade:3,preparo:"2 a 4 semanas",recorrencia:3,equipamento:"Computador",crescimento:5},{slug:"automacoes",custo:"R$ 0",custoNota:1,dificuldade:5,preparo:"6 a 10 semanas",recorrencia:5,equipamento:"Computador",crescimento:5},{slug:"conteudo",custo:"R$ 0",custoNota:1,dificuldade:3,preparo:"Contínuo (3–6 meses)",recorrencia:4,equipamento:"Celular",crescimento:5},{slug:"apresentacoes",custo:"R$ 0",custoNota:1,dificuldade:2,preparo:"2 a 3 semanas",recorrencia:2,equipamento:"Computador",crescimento:3}],_g="gd:v1",Nm={done:[],reading:!1,introSeen:!1};let Tn=(()=>{try{return{...Nm,...JSON.parse(localStorage.getItem(_g)||"{}")}}catch{return Nm}})();const gl=new Set;function vl(e){const t=typeof e=="function"?e(Tn):e;Tn={...Tn,...t};try{localStorage.setItem(_g,JSON.stringify(Tn))}catch{}gl.forEach(o=>o())}const ka=()=>C.useSyncExternalStore(e=>(gl.add(e),()=>gl.delete(e)),()=>Tn),ni=e=>vl(t=>t.done.includes(e)?{}:{done:[...t.done,e]});function Kk(){const[e,t]=C.useState(location.hash);C.useEffect(()=>{const n=()=>t(location.hash);return addEventListener("hashchange",n),()=>removeEventListener("hashchange",n)},[]);const o=e.replace(/^#\/?/,"").split("/").filter(Boolean);return{page:o[0]||"",arg:o[1]||"",sub:o[2]||""}}const ie=e=>{location.hash="#/"+e},Qk={Sparkles:Vg,LayoutGrid:Zb,Palette:ik,MonitorSmartphone:ak,Clapperboard:Bb,Wand2:wk,Store:hk,Share2:pk,Package:rk,Workflow:bk,Radio:ck,Presentation:lk,Target:vk,Briefcase:_b,ShieldCheck:fk,CalendarCheck:Fb,BookA:Ib,Wrench:kk},rn=({name:e,...t})=>{const o=Qk[e]??Vg;return c.jsx(o,{...t})},Yk=/(\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;function ce({text:e}){const t=e.split(Yk).filter(o=>o!=="");return c.jsx(c.Fragment,{children:t.map((o,n)=>{let a=o;const s=o.match(/^\[([^\]]+)\]\(([^)]+)\)$/);if(s){const r=/^https?:/.test(s[2]);a=c.jsx("a",{href:s[2],...r?{target:"_blank",rel:"noopener noreferrer"}:{},children:s[1]})}else o.startsWith("**")?a=c.jsx("strong",{children:o.slice(2,-2)}):o.startsWith("`")?a=c.jsx("code",{children:o.slice(1,-1)}):o.startsWith("*")&&o.length>2&&(a=c.jsx("em",{children:o.slice(1,-1)}));return c.jsx(C.Fragment,{children:a},n)})})}const Yu=C.createContext(!1),Xu=()=>C.useContext(Yu);function oe({children:e,delay:t=0,className:o=""}){return Xu()?c.jsx("div",{className:o,children:e}):c.jsx(I.div,{className:o,initial:{opacity:0,y:18},whileInView:{opacity:1,y:0},viewport:{once:!0,margin:"-60px"},transition:{duration:.6,delay:t,ease:[.22,1,.36,1]},children:e})}function yl({value:e,prefix:t="",suffix:o="",decimals:n=0}){const a=C.useRef(null),s=Rg(a,{once:!0}),r=Xu(),[i,l]=C.useState(r?e:0);return C.useEffect(()=>{if(r||!s)return;const u=Tb(0,e,{duration:1.6,ease:[.16,1,.3,1],onUpdate:l});return()=>u.stop()},[s,e,r]),c.jsxs("span",{ref:a,children:[t,i.toLocaleString("pt-BR",{minimumFractionDigits:n,maximumFractionDigits:n}),o]})}const Rm={tip:{icon:Jb,label:"Dica",cls:"border-emerald-500/30 bg-emerald-500/[.06] text-emerald-300"},pro:{icon:Vb,label:"Dica profissional",cls:"border-lime-400/30 bg-lime-400/[.06] text-lime-400"},warn:{icon:yk,label:"Atenção",cls:"border-amber-400/30 bg-amber-400/[.06] text-amber-300"},info:{icon:Yb,label:"Para saber",cls:"border-sky-400/25 bg-sky-400/[.05] text-sky-300"},legal:{icon:mk,label:"O que diz a lei",cls:"border-violet-400/25 bg-violet-400/[.05] text-violet-300"},money:{icon:xk,label:"Dinheiro",cls:"border-lime-400/30 bg-lime-400/[.06] text-lime-400"}};function Xk({text:e,id:t}){const o="gd:chk:"+t,[n,a]=C.useState(()=>localStorage.getItem(o)==="1");return c.jsx("li",{children:c.jsxs("button",{onClick:()=>{a(!n),localStorage.setItem(o,n?"0":"1")},className:"group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition hover:bg-white/[.03]",children:[c.jsx("span",{className:`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${n?"border-lime-400 bg-lime-400 text-ink-950":"border-white/20 group-hover:border-lime-400/60"}`,children:n&&c.jsx(hr,{size:14,strokeWidth:3})}),c.jsx("span",{className:`transition ${n?"text-mist-400 line-through decoration-lime-400/50":""}`,children:c.jsx(ce,{text:e})})]})})}function Zk({text:e}){const[t,o]=C.useState(!1);return c.jsxs("button",{className:"no-print inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1 text-xs font-medium text-mist-300 transition hover:border-lime-400/50 hover:text-lime-400 active:scale-95",onClick:()=>{var n;(n=navigator.clipboard)==null||n.writeText(e).then(()=>{o(!0),setTimeout(()=>o(!1),1600)})},children:[t?c.jsx(hr,{size:13}):c.jsx($b,{size:13}),t?"Copiado!":"Copiar"]})}const Dm={WhatsApp:{icon:nk,color:"text-emerald-400"},Instagram:{icon:Xb,color:"text-pink-400"},"E-mail":{icon:tk,color:"text-sky-300"}};function ai({n:e,max:t=5}){return c.jsx("span",{className:"inline-flex gap-1",children:Array.from({length:t},(o,n)=>c.jsx("span",{className:`h-1.5 w-4 rounded-full ${n<e?"bg-gradient-to-r from-emerald-400 to-lime-400":"bg-white/10"}`},n))})}function Jk(){const[e,t]=C.useState("ordem"),o=[...Hk].sort((a,s)=>e==="ordem"?0:e==="dificuldade"?a.dificuldade-s.dificuldade:s[e]-a[e]),n=(a,s)=>c.jsx("button",{onClick:()=>t(a),className:`no-print rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${e===a?"bg-lime-400 text-ink-950":"border border-white/10 text-mist-300 hover:border-lime-400/50"}`,children:s});return c.jsxs("div",{className:"my-8",children:[c.jsxs("div",{className:"mb-4 flex flex-wrap gap-2",children:[n("ordem","Ordem do livro"),n("dificuldade","Mais fácil primeiro"),n("recorrencia","Mais recorrente"),n("crescimento","Maior crescimento")]}),c.jsx("div",{className:"grid gap-3 md:grid-cols-2",children:o.map((a,s)=>{const r=Ig(a.slug);return c.jsx(oe,{delay:Math.min(s*.04,.3),children:c.jsxs("button",{onClick:()=>ie("cap/"+a.slug),className:"card print-avoid group w-full p-5 text-left transition hover:-translate-y-0.5 hover:border-lime-400/30",children:[c.jsxs("div",{className:"flex items-baseline justify-between gap-3",children:[c.jsx("span",{className:"font-mono text-xs text-lime-400",children:r.label.toUpperCase()}),c.jsx("span",{className:"font-mono text-xs text-mist-400",children:a.custo})]}),c.jsx("div",{className:"ink-title mt-1 font-display text-[1.05rem] font-bold leading-snug text-white",children:r.title}),c.jsxs("div",{className:"mt-4 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 text-[.8rem] text-mist-300",children:[c.jsx("span",{className:"muted",children:"Dificuldade"}),c.jsx(ai,{n:a.dificuldade}),c.jsx("span",{className:"muted",children:"Receita recorrente"}),c.jsx(ai,{n:a.recorrencia}),c.jsx("span",{className:"muted",children:"Crescimento"}),c.jsx(ai,{n:a.crescimento}),c.jsx("span",{className:"muted",children:"Preparo"}),c.jsx("span",{children:a.preparo}),c.jsx("span",{className:"muted",children:"Equipamento"}),c.jsx("span",{children:a.equipamento})]}),c.jsxs("span",{className:"mt-4 inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 opacity-80 transition group-hover:gap-2 group-hover:opacity-100",children:["Ler capítulo ",c.jsx(da,{size:13})]})]})},a.slug)})}),c.jsx("p",{className:"muted mt-4 text-xs text-mist-400",children:"Notas de 1 a 5 e custos são estimativas ilustrativas do autor para comparar caminhos — não são promessa de resultado nem de renda."})]})}function cs({b:e,idx:t,sectionNo:o,chapterSlug:n}){switch(e.t){case"section":return c.jsx(oe,{className:"print-avoid print-keep",children:c.jsxs("div",{id:e.id,className:"print-tight scroll-mt-28 pt-16",children:[c.jsxs("div",{className:"flex items-center gap-3 font-mono text-xs tracking-[.2em] text-lime-400",children:[c.jsx("span",{children:String(o??0).padStart(2,"0")}),c.jsx("span",{className:"h-px w-10 bg-lime-400/50"})]}),c.jsx("h2",{className:"ink-title mt-3 font-display text-[1.9rem] font-extrabold leading-tight tracking-tight text-white md:text-[2.3rem]",children:e.title})]})});case"h3":return c.jsx(oe,{className:"print-keep",children:c.jsx("h3",{className:"ink-title mt-9 font-display text-xl font-bold text-white",children:c.jsx(ce,{text:e.text})})});case"p":return c.jsx(oe,{children:c.jsx("p",{className:"mt-5",children:c.jsx(ce,{text:e.text})})});case"list":return c.jsx(oe,{children:c.jsx("ul",{className:"mt-5 space-y-2.5",children:e.items.map((a,s)=>c.jsxs("li",{className:"flex gap-3",children:[e.ordered?c.jsx("span",{className:"mt-[.35em] font-mono text-xs font-bold text-lime-400",children:String(s+1).padStart(2,"0")}):c.jsx("span",{className:"mt-[.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400"}),c.jsx("span",{children:c.jsx(ce,{text:a})})]},s))})});case"checklist":return c.jsx(oe,{children:c.jsxs("div",{className:"card print-avoid mt-6 p-2 md:p-3",children:[c.jsx("div",{className:"px-3 pb-1 pt-2 font-mono text-[.7rem] tracking-[.18em] text-lime-400",children:"CHECKLIST · TOQUE PARA MARCAR"}),e.title&&c.jsx("div",{className:"ink-title px-3 pb-1 font-display text-lg font-bold text-white",children:e.title}),c.jsx("ul",{children:e.items.map((a,s)=>c.jsx(Xk,{text:a,id:`${n}:${t}:${s}`},s))})]})});case"quote":return c.jsx(oe,{children:c.jsxs("figure",{className:"print-avoid my-14 border-y border-white/10 py-10 text-center hairline",children:[c.jsx(uk,{className:"mx-auto mb-4 text-lime-400",size:28}),c.jsx("blockquote",{className:"ink-title mx-auto max-w-2xl font-serif text-[1.9rem] italic leading-snug text-white md:text-[2.3rem]",children:c.jsx(ce,{text:e.text})})]})});case"hook":return c.jsx(oe,{children:c.jsxs("div",{id:o?"o-gancho":void 0,className:"print-avoid relative mt-2 scroll-mt-24 overflow-hidden rounded-3xl border border-lime-400/20 bg-gradient-to-br from-emerald-500/[.12] via-transparent to-lime-400/[.06] p-7 md:p-10",children:[c.jsxs("div",{className:"font-mono text-[.7rem] tracking-[.22em] text-lime-400",children:[o?`${String(o).padStart(2,"0")} · `:"","O GANCHO"]}),c.jsx("p",{className:"ink-title mt-3 font-serif text-[1.65rem] italic leading-snug text-white md:text-[2rem]",children:c.jsx(ce,{text:e.text})})]})});case"callout":{const a=Rm[e.kind]??Rm.tip,s=a.icon;return c.jsx(oe,{children:c.jsxs("aside",{className:`print-avoid mt-7 rounded-2xl border p-5 md:p-6 ${a.cls}`,children:[c.jsxs("div",{className:"flex items-center gap-2 font-display text-sm font-bold",children:[c.jsx(s,{size:17}),e.title||a.label]}),c.jsx("div",{className:"prose-gd -mt-2 text-[.98rem]",children:e.body.map((r,i)=>c.jsx(cs,{b:r,idx:i,chapterSlug:n},i))})]})})}case"tools":return c.jsx("div",{className:"mt-6 grid gap-3 sm:grid-cols-2",children:e.items.map((a,s)=>c.jsx(oe,{delay:Math.min(s*.05,.25),children:c.jsxs("div",{className:"card print-avoid h-full p-5 transition hover:-translate-y-0.5 hover:border-emerald-400/30",children:[c.jsxs("div",{className:"flex items-center justify-between gap-2",children:[c.jsx("a",{href:a.url,target:"_blank",rel:"noopener noreferrer",className:"ink-title font-display text-lg font-bold text-white no-underline hover:text-lime-400",children:a.name}),a.url&&c.jsx("a",{href:a.url,target:"_blank",rel:"noopener noreferrer",className:"text-mist-400 hover:text-lime-400","aria-label":`Abrir ${a.name}`,children:c.jsx(Gb,{size:15})})]}),c.jsxs("p",{className:"mt-2 text-[.93rem] leading-relaxed",children:[c.jsx("span",{className:"font-semibold text-emerald-400",children:"Para que serve: "}),c.jsx(ce,{text:a.what})]}),a.how&&c.jsxs("p",{className:"mt-2 text-[.93rem] leading-relaxed",children:[c.jsx("span",{className:"font-semibold text-lime-400",children:"Como usar: "}),c.jsx(ce,{text:a.how})]})]})},s))});case"steps":return c.jsx("ol",{className:"relative mt-7 space-y-1 border-l border-white/10 pl-7 hairline",children:e.items.map((a,s)=>c.jsx(oe,{delay:Math.min(s*.03,.2),children:c.jsxs("li",{className:"print-avoid relative pb-5",children:[c.jsx("span",{className:"absolute -left-[2.35rem] flex h-8 w-8 items-center justify-center rounded-full border border-lime-400/40 bg-ink-900 font-mono text-xs font-bold text-lime-400",children:s+1}),c.jsx("div",{className:"ink-title font-display text-[1.05rem] font-bold text-white",children:c.jsx(ce,{text:a.title})}),c.jsx("p",{className:"mt-1",children:c.jsx(ce,{text:a.text})})]})},s))});case"flow":return c.jsx(oe,{children:c.jsx("div",{className:"print-avoid my-8 flex flex-wrap items-center gap-2",children:e.items.map((a,s)=>c.jsxs("div",{className:"flex items-center gap-2",children:[c.jsxs("div",{className:"rounded-xl border border-emerald-400/25 bg-emerald-400/[.06] px-3.5 py-2 text-sm font-semibold text-emerald-300",children:[c.jsx("span",{className:"mr-1.5 font-mono text-xs text-lime-400",children:s+1}),c.jsx(ce,{text:a})]}),s<e.items.length-1&&c.jsx(da,{size:16,className:"text-mist-500"})]},s))})});case"days":return c.jsx("div",{className:"mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3",children:e.items.map((a,s)=>c.jsx(oe,{delay:Math.min(s*.04,.3),children:c.jsxs("div",{className:"card print-avoid h-full p-4",children:[c.jsx("div",{className:"font-mono text-xs font-bold tracking-[.15em] text-lime-400",children:a.day.toUpperCase()}),c.jsx("p",{className:"mt-1.5 text-[.95rem] leading-relaxed",children:c.jsx(ce,{text:a.task})})]})},s))});case"msg":{const a=Dm[e.channel]??Dm.WhatsApp,s=a.icon;return c.jsx(oe,{children:c.jsxs("div",{className:"card print-avoid mt-6 overflow-hidden",children:[c.jsxs("div",{className:"flex items-center justify-between gap-3 border-b border-white/[.06] px-5 py-3 hairline",children:[c.jsxs("div",{className:"flex items-center gap-2 text-sm font-semibold",children:[c.jsx(s,{size:16,className:a.color}),c.jsx("span",{className:"ink-title text-white",children:e.channel}),e.title&&c.jsxs("span",{className:"muted text-mist-400",children:["· ",e.title]})]}),c.jsx(Zk,{text:e.text})]}),c.jsx("div",{className:"p-5",children:c.jsx("div",{className:"max-w-xl whitespace-pre-line rounded-2xl rounded-tl-md bg-emerald-500/[.10] px-4 py-3 text-[.95rem] leading-relaxed",children:e.text})})]})})}case"case":return c.jsx(oe,{children:c.jsxs("div",{className:"print-avoid mt-8 rounded-3xl border border-white/10 bg-gradient-to-b from-white/[.04] to-transparent p-6 md:p-8 hairline",children:[c.jsxs("div",{className:"flex flex-wrap items-center gap-2",children:[c.jsxs("span",{className:"inline-flex items-center gap-1.5 rounded-full bg-lime-400/10 px-3 py-1 font-mono text-[.68rem] font-bold tracking-[.15em] text-lime-400",children:[c.jsx(Kb,{size:12}),"CASO HIPOTÉTICO"]}),c.jsx("span",{className:"ink-title font-display text-lg font-bold text-white",children:e.title})]}),c.jsx("div",{className:"prose-gd",children:e.body.map((a,s)=>c.jsx(cs,{b:a,idx:s,chapterSlug:n},s))})]})});case"proposal":return c.jsx(oe,{children:c.jsxs("div",{className:"print-avoid mt-8 rounded-2xl border border-white/10 bg-[#0e1210] p-6 font-[450] md:p-8 hairline",children:[c.jsxs("div",{className:"flex items-center gap-2 font-mono text-[.7rem] font-bold tracking-[.18em] text-emerald-400",children:[c.jsx(Hb,{size:14}),"MODELO · ",e.title.toUpperCase()]}),c.jsx("div",{className:"prose-gd text-[.97rem]",children:e.body.map((a,s)=>c.jsx(cs,{b:a,idx:s,chapterSlug:n},s))})]})});case"price":return c.jsxs("div",{className:"mt-7",children:[c.jsx("div",{className:"grid gap-3 md:grid-cols-3",children:e.items.map((a,s)=>c.jsx(oe,{delay:s*.07,children:c.jsxs("div",{className:`card print-avoid relative h-full p-5 ${a.tag?"border-lime-400/40 shadow-glow":""}`,children:[a.tag&&c.jsx("span",{className:"absolute -top-2.5 right-4 rounded-full bg-lime-400 px-2.5 py-0.5 text-[.68rem] font-bold text-ink-950",children:a.tag}),c.jsx("div",{className:"font-mono text-xs tracking-[.15em] text-emerald-400",children:a.name.toUpperCase()}),c.jsx("div",{className:"ink-title mt-2 font-display text-[1.6rem] font-extrabold text-white",children:a.price}),c.jsx("p",{className:"mt-2 text-[.92rem] leading-relaxed",children:c.jsx(ce,{text:a.desc})})]})},s))}),c.jsx("p",{className:"muted mt-3 text-xs text-mist-400",children:e.note??"Valores ilustrativos para referência — ajuste à sua região, experiência e escopo. Não são valores comprovados de mercado."})]});case"table":return c.jsx(oe,{children:c.jsxs("div",{className:"print-avoid mt-7 overflow-x-auto rounded-2xl border border-white/10 hairline",children:[c.jsxs("table",{className:"w-full min-w-[520px] border-collapse text-left text-[.92rem]",children:[c.jsx("thead",{children:c.jsx("tr",{className:"bg-white/[.04]",children:e.head.map((a,s)=>c.jsx("th",{className:"ink-title px-4 py-3 font-display text-[.8rem] font-bold uppercase tracking-wider text-white",children:c.jsx(ce,{text:a})},s))})}),c.jsx("tbody",{children:e.rows.map((a,s)=>c.jsx("tr",{className:"border-t border-white/[.06] align-top hairline",children:a.map((r,i)=>c.jsx("td",{className:`px-4 py-3 ${i===0?"font-semibold text-mist-100":""}`,children:c.jsx(ce,{text:r})},i))},s))})]}),e.caption&&c.jsx("div",{className:"muted border-t border-white/[.06] px-4 py-2.5 text-xs text-mist-400 hairline",children:c.jsx(ce,{text:e.caption})})]})});case"chart":{const a=Math.max(...e.items.map(s=>s.value),1);return c.jsx(eC,{title:e.title,items:e.items,max:a,note:e.note})}case"stats":return c.jsx("div",{className:"my-10 grid grid-cols-2 gap-3 md:grid-cols-4",children:e.items.map((a,s)=>c.jsx(oe,{delay:s*.06,children:c.jsxs("div",{className:"card print-avoid p-5",children:[c.jsx("div",{className:"ink-title font-display text-[2.2rem] font-extrabold leading-none text-white",children:c.jsx("span",{className:"text-gradient",children:c.jsx(yl,{value:a.value,prefix:a.prefix,suffix:a.suffix})})}),c.jsx("div",{className:"muted mt-2 text-sm text-mist-400",children:a.label})]})},s))});case"compare":return c.jsx(Jk,{});case"sources":return c.jsx(oe,{children:c.jsxs("div",{className:"card print-avoid mt-7 p-5",children:[c.jsxs("div",{className:"mb-2 flex items-center gap-2 font-mono text-[.7rem] font-bold tracking-[.18em] text-emerald-400",children:[c.jsx(ek,{size:14}),"FONTES OFICIAIS"]}),c.jsx("ul",{className:"space-y-2.5 text-[.95rem]",children:e.items.map((a,s)=>c.jsxs("li",{children:[c.jsx("a",{href:a.url,target:"_blank",rel:"noopener noreferrer",children:a.name}),a.note&&c.jsxs("span",{className:"muted text-mist-400",children:[" — ",c.jsx(ce,{text:a.note})]})]},s))})]})})}}function eC({title:e,items:t,max:o,note:n}){const a=C.useRef(null),s=Rg(a,{once:!0,margin:"-40px"}),r=Xu(),i=r||s;return c.jsxs("div",{ref:a,className:"card print-avoid mt-7 p-5 md:p-6",children:[c.jsx("div",{className:"ink-title font-display text-[1.02rem] font-bold text-white",children:e}),c.jsx("div",{className:"mt-4 space-y-3",children:t.map((l,u)=>c.jsxs("div",{children:[c.jsxs("div",{className:"mb-1 flex justify-between gap-3 text-[.85rem]",children:[c.jsx("span",{className:"text-mist-300 muted",children:l.label}),c.jsx("span",{className:"font-mono font-semibold text-lime-400",children:l.display})]}),c.jsx("div",{className:"h-2.5 overflow-hidden rounded-full bg-white/[.06]",children:c.jsx("div",{className:"h-full rounded-full bg-gradient-to-r from-emerald-500 to-lime-400",style:{width:i?`${l.value/o*100}%`:"0%",transition:r?"none":`width 1.2s cubic-bezier(.16,1,.3,1) ${u*.08}s`}})})]},u))}),n&&c.jsx("p",{className:"muted mt-4 text-xs text-mist-400",children:c.jsx(ce,{text:n})})]})}function tC(){const e=ka(),t=Bs(0),o=Bs(0),n=fl(t,{stiffness:60,damping:20}),a=fl(o,{stiffness:60,damping:20}),s=Wa(n,m=>m*18),r=Wa(a,m=>m*18),i=Wa(n,m=>m*-10),l=Wa(a,m=>m*-10);C.useEffect(()=>{const m=v=>{t.set(v.clientX/innerWidth-.5),o.set(v.clientY/innerHeight-.5)};return addEventListener("pointermove",m),()=>removeEventListener("pointermove",m)},[t,o]);const u=e.last&&le.find(m=>m.slug===e.last.slug),d=Math.round(e.done.length/le.length*100),p=le.reduce((m,v)=>m+v.minutes,0);return c.jsxs("div",{className:"glow-bg relative min-h-[100svh] overflow-hidden",children:[c.jsx("div",{className:"deco pointer-events-none absolute inset-4 rounded-[2rem] border border-white/[.06] md:inset-6"}),c.jsx(I.div,{style:{x:i,y:l},className:"deco pointer-events-none absolute -right-40 top-10 h-[38rem] w-[38rem] rounded-full border border-emerald-400/10"}),c.jsx(I.div,{style:{x:s,y:r},className:"deco pointer-events-none absolute -right-20 top-32 h-[26rem] w-[26rem] rounded-full border border-lime-400/10"}),c.jsxs("div",{className:"relative mx-auto flex min-h-[100svh] max-w-6xl flex-col px-6 pb-10 pt-10 md:px-12",children:[c.jsxs("header",{className:"flex items-center justify-between",children:[c.jsxs("div",{className:"flex items-center gap-2.5",children:[c.jsx("div",{className:"flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400 text-ink-950",children:c.jsx("svg",{viewBox:"0 0 24 24",width:"20",height:"20",fill:"none",stroke:"currentColor",strokeWidth:"2.6",strokeLinecap:"round",strokeLinejoin:"round",children:c.jsx("path",{d:"M4 17l5-5 4 4 7-8"})})}),c.jsxs("div",{className:"leading-tight",children:[c.jsx("div",{className:"font-display text-sm font-extrabold tracking-wide",children:"GERAÇÃO DO DINHEIRO"}),c.jsx("div",{className:"font-mono text-[.65rem] tracking-[.25em] text-mist-400",children:"EDIÇÃO 2026 · E-BOOK INTERATIVO"})]})]}),c.jsxs("button",{onClick:()=>ie("sumario"),className:"hidden items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm font-semibold text-mist-200 transition hover:border-lime-400/50 hover:text-lime-400 sm:flex",children:[c.jsx(Tm,{size:16}),"Sumário"]})]}),c.jsxs("div",{className:"grid flex-1 items-center gap-12 py-12 lg:grid-cols-[1.25fr_1fr]",children:[c.jsxs("div",{children:[c.jsxs(I.div,{initial:{opacity:0,y:12},animate:{opacity:1,y:0},transition:{delay:.15},className:"inline-flex items-center gap-2 rounded-full border border-lime-400/25 bg-lime-400/[.06] px-3.5 py-1.5 font-mono text-[.7rem] tracking-[.2em] text-lime-400",children:[c.jsx("span",{className:"h-1.5 w-1.5 animate-pulse rounded-full bg-lime-400"}),"MANUAL DE NEGÓCIOS PARA JOVENS"]}),c.jsxs("h1",{className:"mt-6 font-display font-extrabold leading-[.88] tracking-tight",children:[c.jsx(I.span,{className:"block text-[17vw] sm:text-[6.8rem] lg:text-[7.6rem]",initial:{opacity:0,y:40},animate:{opacity:1,y:0},transition:{duration:.9,ease:[.16,1,.3,1]},children:"A GERAÇÃO"}),c.jsx(I.span,{className:"block font-serif text-[15vw] font-normal italic leading-[1] text-gradient sm:text-[6.2rem] lg:text-[7rem]",initial:{opacity:0,y:40},animate:{opacity:1,y:0},transition:{duration:.9,delay:.12,ease:[.16,1,.3,1]},children:"do dinheiro"})]}),c.jsxs(I.p,{initial:{opacity:0},animate:{opacity:1},transition:{delay:.5},className:"mt-7 max-w-xl text-lg leading-relaxed text-mist-200 md:text-xl",children:[c.jsx("strong",{className:"text-white",children:"10 maneiras inteligentes de ganhar dinheiro sendo adolescente em 2026"})," — com planos de negócio simplificados, ferramentas reais, preços, roteiros de abordagem e um plano de 30 dias."]}),c.jsxs(I.div,{initial:{opacity:0,y:10},animate:{opacity:1,y:0},transition:{delay:.65},className:"mt-9 flex flex-wrap gap-3",children:[u?c.jsxs("button",{onClick:()=>ie("cap/"+u.slug),className:"group inline-flex items-center gap-2 rounded-full bg-lime-400 px-6 py-3.5 font-display font-bold text-ink-950 transition hover:shadow-[0_0_40px_-6px_rgba(198,241,53,.7)] active:scale-[.98]",children:[c.jsx(Lg,{size:18}),"Continuar: ",u.label,c.jsx(da,{size:18,className:"transition group-hover:translate-x-1"})]}):c.jsxs("button",{onClick:()=>ie("cap/introducao"),className:"group inline-flex items-center gap-2 rounded-full bg-lime-400 px-6 py-3.5 font-display font-bold text-ink-950 transition hover:shadow-[0_0_40px_-6px_rgba(198,241,53,.7)] active:scale-[.98]",children:["Começar a leitura",c.jsx(da,{size:18,className:"transition group-hover:translate-x-1"})]}),c.jsxs("button",{onClick:()=>ie("sumario"),className:"inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 font-display font-semibold text-white transition hover:border-lime-400/50 hover:text-lime-400",children:[c.jsx(Tm,{size:18}),"Sumário"]}),c.jsxs("a",{href:"./a-geracao-do-dinheiro.pdf",download:!0,className:"inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3.5 font-display font-semibold text-white transition hover:border-lime-400/50 hover:text-lime-400",children:[c.jsx(Wb,{size:18}),"PDF"]})]}),e.done.length>0&&c.jsxs("div",{className:"mt-5 flex items-center gap-3 text-sm text-mist-400",children:[c.jsx("div",{className:"h-1.5 w-40 overflow-hidden rounded-full bg-white/10",children:c.jsx("div",{className:"h-full bg-gradient-to-r from-emerald-500 to-lime-400",style:{width:d+"%"}})}),d,"% lido ",c.jsxs("button",{onClick:()=>ie("cap/introducao"),className:"inline-flex items-center gap-1 hover:text-lime-400",children:[c.jsx(dk,{size:13}),"recomeçar"]})]})]}),c.jsxs(I.div,{style:{x:s,y:r},className:"relative hidden h-[30rem] lg:block",children:[Mm.map((m,v)=>{const x=v/Mm.length*Math.PI*2-Math.PI/2,y=175;return c.jsx(I.button,{onClick:()=>ie("cap/"+m.slug),title:m.title,className:"absolute left-1/2 top-1/2 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-ink-800/80 text-emerald-300 backdrop-blur transition hover:border-lime-400/60 hover:text-lime-400",style:{marginLeft:Math.cos(x)*y-28,marginTop:Math.sin(x)*y-28},initial:{opacity:0,scale:.5},animate:{opacity:1,scale:1,y:[0,-6,0]},transition:{delay:.4+v*.06,y:{duration:4+v%3,repeat:1/0,ease:"easeInOut",delay:v*.2}},children:c.jsx(rn,{name:m.icon,size:22})},m.slug)}),c.jsxs("div",{className:"absolute left-1/2 top-1/2 flex h-48 w-48 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border border-lime-400/25 bg-gradient-to-b from-emerald-500/20 to-transparent text-center shadow-glow",children:[c.jsx("div",{className:"font-display text-6xl font-extrabold text-white",children:c.jsx(yl,{value:10})}),c.jsx("div",{className:"font-mono text-[.65rem] tracking-[.25em] text-lime-400",children:"OPORTUNIDADES"})]})]})]}),c.jsx("div",{className:"grid grid-cols-2 gap-3 border-t border-white/[.07] pt-6 sm:grid-cols-4",children:[["10","planos de negócio"],["12","etapas por capítulo"],["30","dias de plano de ação"],[String(p),"minutos de leitura"]].map(([m,v],x)=>c.jsxs("div",{children:[c.jsx("div",{className:"font-display text-3xl font-extrabold text-white",children:c.jsx(yl,{value:Number(m)})}),c.jsx("div",{className:"text-sm text-mist-400",children:v})]},x))})]})]})}function oC({current:e,onPick:t}){const o=ka(),n=[["Começo",le.filter(a=>a.kind==="intro"||a.kind==="map")],["As 10 oportunidades",le.filter(a=>a.kind==="idea")],["Capítulos extras",le.filter(a=>a.kind==="extra"||a.kind==="special")],["Plano e referências",le.filter(a=>a.kind==="plan"||a.kind==="ref")]];return c.jsx("div",{className:"space-y-7",children:n.map(([a,s])=>c.jsxs("div",{children:[c.jsx("div",{className:"mb-2 px-3 font-mono text-[.68rem] tracking-[.22em] text-mist-500",children:a.toUpperCase()}),s.map(r=>{const i=o.done.includes(r.slug);return c.jsxs("button",{onClick:()=>{ie("cap/"+r.slug),t==null||t()},className:`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${e===r.slug?"bg-lime-400/10 text-white":"text-mist-300 hover:bg-white/[.04] hover:text-white"}`,children:[c.jsx("span",{className:`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${e===r.slug?"border-lime-400/50 text-lime-400":"border-white/10 text-emerald-400"}`,children:c.jsx(rn,{name:r.icon,size:16})}),c.jsxs("span",{className:"min-w-0 flex-1",children:[c.jsx("span",{className:"block font-mono text-[.65rem] tracking-[.15em] text-mist-500",children:r.label.toUpperCase()}),c.jsx("span",{className:"block truncate text-[.9rem] font-semibold",children:r.title})]}),i&&c.jsx(hr,{size:15,className:"shrink-0 text-lime-400"})]},r.slug)})]},a))})}function nC(){const e=ka();return c.jsx("div",{className:"glow-bg min-h-[100svh] px-5 pb-24 pt-8 md:px-10",children:c.jsxs("div",{className:"mx-auto max-w-5xl",children:[c.jsxs("div",{className:"flex items-center justify-between",children:[c.jsxs("button",{onClick:()=>ie(""),className:"inline-flex items-center gap-2 text-sm font-semibold text-mist-300 hover:text-lime-400",children:[c.jsx(Qu,{size:16}),"Capa"]}),c.jsxs("span",{className:"font-mono text-xs text-mist-400",children:[e.done.length,"/",le.length," capítulos lidos"]})]}),c.jsxs(I.h1,{initial:{opacity:0,y:20},animate:{opacity:1,y:0},className:"mt-10 font-display text-5xl font-extrabold tracking-tight md:text-7xl",children:["Sumário",c.jsx("span",{className:"font-serif font-normal italic text-gradient",children:" interativo"})]}),c.jsx("p",{className:"mt-4 max-w-2xl text-mist-300",children:"Toque em qualquer capítulo para ir direto a ele. Os capítulos concluídos ganham um ✓ — seu progresso fica salvo neste aparelho."}),c.jsx("div",{className:"mt-12 grid gap-3 md:grid-cols-2",children:le.map((t,o)=>{const n=e.done.includes(t.slug);return c.jsxs(I.button,{onClick:()=>ie("cap/"+t.slug),initial:{opacity:0,y:16},animate:{opacity:1,y:0},transition:{delay:Math.min(o*.035,.5)},whileTap:{scale:.985},className:`card group flex items-start gap-4 p-5 text-left transition hover:-translate-y-0.5 hover:border-lime-400/30 ${t.kind==="idea"?"":"bg-white/[.02]"}`,children:[c.jsx("span",{className:"flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 text-emerald-400 transition group-hover:border-lime-400/50 group-hover:text-lime-400",children:c.jsx(rn,{name:t.icon,size:20})}),c.jsxs("span",{className:"min-w-0 flex-1",children:[c.jsxs("span",{className:"flex items-center gap-2 font-mono text-[.68rem] tracking-[.18em] text-lime-400",children:[t.label.toUpperCase(),c.jsxs("span",{className:"text-mist-500",children:["· ",t.minutes," MIN"]}),n&&c.jsx(hr,{size:13})]}),c.jsx("span",{className:"mt-1 block font-display text-lg font-bold leading-snug text-white",children:t.title}),c.jsx("span",{className:"mt-1 block text-sm leading-relaxed text-mist-400",children:t.subtitle})]})]},t.slug)})})]})})}function aC({c:e,idx:t}){return c.jsxs("header",{className:"relative pt-28 md:pt-36",children:[c.jsx("div",{className:"deco pointer-events-none absolute -right-10 top-16 select-none font-display text-[10rem] font-extrabold leading-none text-white/[.035] md:text-[16rem]",children:e.ideaNo?String(e.ideaNo).padStart(2,"0"):String(t+1).padStart(2,"0")}),c.jsxs(I.div,{initial:{opacity:0,y:14},animate:{opacity:1,y:0},transition:{duration:.6},className:"flex items-center gap-3",children:[c.jsx("span",{className:"flex h-10 w-10 items-center justify-center rounded-xl border border-lime-400/30 bg-lime-400/10 text-lime-400",children:c.jsx(rn,{name:e.icon,size:19})}),c.jsx("span",{className:"font-mono text-xs tracking-[.22em] text-lime-400",children:e.label.toUpperCase()}),c.jsxs("span",{className:"muted inline-flex items-center gap-1 font-mono text-xs text-mist-500",children:[c.jsx(Ub,{size:12}),e.minutes," min"]})]}),c.jsx(I.h1,{initial:{opacity:0,y:26},animate:{opacity:1,y:0},transition:{duration:.8,delay:.08,ease:[.16,1,.3,1]},className:"ink-title relative mt-6 font-display text-[2.4rem] font-extrabold leading-[1.02] tracking-tight text-white md:text-[3.6rem]",children:e.title}),c.jsx(I.p,{initial:{opacity:0},animate:{opacity:1},transition:{delay:.3},className:"muted relative mt-5 max-w-2xl font-serif text-[1.45rem] italic leading-snug text-mist-300 md:text-[1.7rem]",children:e.subtitle}),c.jsx(I.div,{initial:{width:0},animate:{width:96},transition:{delay:.4,duration:.8},className:"mt-8 h-[3px] rounded bg-gradient-to-r from-emerald-500 to-lime-400"})]})}function Fg({c:e}){var n;const t=e.kind==="idea"&&((n=e.blocks[0])==null?void 0:n.t)==="hook";let o=t?1:0;return c.jsx("div",{className:"prose-gd",children:e.blocks.map((a,s)=>c.jsx(cs,{b:a,idx:s,sectionNo:a.t==="section"?++o:a.t==="hook"&&t&&s===0?1:void 0,chapterSlug:e.slug},s))})}function sC({slug:e}){const t=ka(),o=Math.max(0,le.findIndex(y=>y.slug===e)),n=le[o],a=le[o-1],s=le[o+1],[r,i]=C.useState(!1),[l,u]=C.useState(!1),{scrollYProgress:d}=ub(),p=fl(d,{stiffness:120,damping:30}),m=C.useMemo(()=>{var b;const y=n.blocks.filter(h=>h.t==="section");return n.kind==="idea"&&((b=n.blocks[0])==null?void 0:b.t)==="hook"?[{id:"o-gancho",title:"O gancho"},...y]:y},[n]),v=C.useRef(!1);C.useEffect(()=>{var b;const y=((b=t.last)==null?void 0:b.slug)===e&&!v.current?t.last.y:0;v.current=!0,requestAnimationFrame(()=>window.scrollTo({top:y})),i(!1)},[e]),C.useEffect(()=>{let y=0;const b=()=>{u(scrollY>900),clearTimeout(y),y=window.setTimeout(()=>{vl({last:{slug:e,y:Math.round(scrollY)}}),scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)>.92&&ni(e)},250)};return addEventListener("scroll",b,{passive:!0}),()=>{removeEventListener("scroll",b),clearTimeout(y)}},[e]),C.useEffect(()=>{const y=b=>{b.target instanceof HTMLInputElement||(b.key==="ArrowRight"&&s&&ie("cap/"+s.slug),b.key==="ArrowLeft"&&a&&ie("cap/"+a.slug))};return addEventListener("keydown",y),()=>removeEventListener("keydown",y)},[s,a]);const x=(t.done.length+(t.done.includes(e),0))/le.length;return c.jsx(Yu.Provider,{value:t.reading,children:c.jsxs("div",{className:"reader-surface glow-bg min-h-[100svh]",children:[c.jsxs("div",{className:"topbar no-print fixed inset-x-0 top-0 z-40 border-b border-white/[.06] bg-ink-950/75 backdrop-blur-xl hairline",children:[c.jsxs("div",{className:"mx-auto flex h-14 max-w-6xl items-center gap-2 px-3 md:px-6",children:[c.jsx("button",{onClick:()=>i(!0),className:"flex h-10 w-10 items-center justify-center rounded-xl text-mist-200 hover:bg-white/5 hover:text-lime-400","aria-label":"Sumário",children:c.jsx(ok,{size:20})}),c.jsx("button",{onClick:()=>ie(""),className:"hidden h-10 w-10 items-center justify-center rounded-xl text-mist-200 hover:bg-white/5 hover:text-lime-400 sm:flex","aria-label":"Capa",children:c.jsx(Qb,{size:18})}),c.jsxs("div",{className:"min-w-0 flex-1 px-1",children:[c.jsx("div",{className:"truncate font-mono text-[.65rem] tracking-[.2em] text-lime-400",children:n.label.toUpperCase()}),c.jsx("div",{className:"ink-title truncate text-sm font-semibold text-white",children:n.title})]}),c.jsxs("div",{className:"hidden items-center gap-2 font-mono text-xs text-mist-400 md:flex",children:[c.jsx(Lg,{size:14}),Math.round(x*100),"% do livro"]}),c.jsxs("button",{onClick:()=>vl({reading:!t.reading}),className:"flex h-10 items-center gap-1.5 rounded-xl px-2.5 text-sm text-mist-200 hover:bg-white/5 hover:text-lime-400",title:"Modo leitura",children:[t.reading?c.jsx(sk,{size:18}):c.jsx(gk,{size:18}),c.jsx("span",{className:"hidden sm:inline",children:t.reading?"Modo escuro":"Modo leitura"})]}),c.jsx("button",{onClick:()=>ie("imprimir"),className:"flex h-10 w-10 items-center justify-center rounded-xl text-mist-200 hover:bg-white/5 hover:text-lime-400",title:"Imprimir / PDF",children:c.jsx(Og,{size:18})})]}),c.jsx(I.div,{className:"h-[3px] origin-left bg-gradient-to-r from-emerald-500 to-lime-400",style:{scaleX:p}})]}),c.jsx(Qo,{children:r&&c.jsxs(c.Fragment,{children:[c.jsx(I.div,{className:"fixed inset-0 z-50 bg-black/60 backdrop-blur-sm",initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},onClick:()=>i(!1)}),c.jsxs(I.aside,{className:"fixed inset-y-0 left-0 z-50 w-[min(380px,88vw)] overflow-y-auto border-r border-white/10 bg-ink-900 p-4",initial:{x:"-100%"},animate:{x:0},exit:{x:"-100%"},transition:{type:"spring",stiffness:320,damping:34},children:[c.jsxs("div",{className:"mb-5 flex items-center justify-between px-2",children:[c.jsx("button",{onClick:()=>ie("sumario"),className:"font-display text-lg font-extrabold text-white hover:text-lime-400",children:"Sumário"}),c.jsx("button",{onClick:()=>i(!1),className:"flex h-9 w-9 items-center justify-center rounded-lg text-mist-300 hover:bg-white/5",children:c.jsx(Ck,{size:18})})]}),c.jsxs("div",{className:"mb-5 px-3",children:[c.jsx("div",{className:"h-1.5 overflow-hidden rounded-full bg-white/10",children:c.jsx("div",{className:"h-full bg-gradient-to-r from-emerald-500 to-lime-400",style:{width:x*100+"%"}})}),c.jsxs("div",{className:"mt-1.5 font-mono text-[.68rem] text-mist-500",children:[t.done.length," de ",le.length," capítulos concluídos"]})]}),c.jsx(oC,{current:e,onPick:()=>i(!1)})]})]})}),c.jsx(Qo,{mode:"wait",children:c.jsxs(I.main,{initial:{opacity:0,y:24},animate:{opacity:1,y:0},exit:{opacity:0,y:-16},transition:{duration:.45,ease:[.22,1,.36,1]},className:"mx-auto grid max-w-6xl gap-10 px-5 pb-28 md:px-8 lg:grid-cols-[minmax(0,1fr)_220px]",children:[c.jsxs("article",{className:"min-w-0 max-w-[46rem]",children:[c.jsx(aC,{c:n,idx:o}),m.length>2&&c.jsx("nav",{className:"no-print mt-8 flex flex-wrap gap-2 lg:hidden",children:m.map((y,b)=>c.jsxs("a",{href:"#/cap/"+e,onClick:h=>{var f;h.preventDefault(),(f=document.getElementById(y.id))==null||f.scrollIntoView({behavior:"smooth"})},className:"rounded-full border border-white/10 px-3 py-1 text-xs text-mist-300 hover:border-lime-400/50 hover:text-lime-400",children:[String(b+1).padStart(2,"0")," ",y.title]},y.id))}),c.jsx(Fg,{c:n}),c.jsxs("div",{className:"no-print mt-20 grid gap-3 sm:grid-cols-2",children:[a?c.jsxs("button",{onClick:()=>ie("cap/"+a.slug),className:"card group p-5 text-left transition hover:border-lime-400/30",children:[c.jsxs("span",{className:"inline-flex items-center gap-1.5 font-mono text-xs text-mist-400 group-hover:text-lime-400",children:[c.jsx(Qu,{size:14}),"ANTERIOR"]}),c.jsx("span",{className:"ink-title mt-1 block font-display font-bold text-white",children:a.title})]}):c.jsx("span",{}),s&&c.jsxs("button",{onClick:()=>{ni(e),ie("cap/"+s.slug)},className:"group rounded-[1.25rem] bg-lime-400 p-5 text-left text-ink-950 transition hover:shadow-[0_0_40px_-8px_rgba(198,241,53,.7)] active:scale-[.99]",children:[c.jsxs("span",{className:"inline-flex items-center gap-1.5 font-mono text-xs font-bold",children:["PRÓXIMO CAPÍTULO",c.jsx(da,{size:14,className:"transition group-hover:translate-x-1"})]}),c.jsx("span",{className:"mt-1 block font-display font-extrabold",children:s.title})]}),!s&&c.jsx("button",{onClick:()=>{ni(e),ie("")},className:"rounded-[1.25rem] bg-lime-400 p-5 text-left font-display font-extrabold text-ink-950",children:"Fim do livro — voltar à capa"})]})]}),m.length>2&&c.jsx("aside",{className:"no-print hidden lg:block",children:c.jsxs("div",{className:"sticky top-24 pt-36",children:[c.jsx("div",{className:"mb-3 font-mono text-[.65rem] tracking-[.22em] text-mist-500",children:"NESTE CAPÍTULO"}),c.jsx(rC,{sections:m})]})})]},e)}),c.jsx(Qo,{children:l&&c.jsx(I.button,{className:"no-print fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-ink-800/90 text-lime-400 shadow-lg backdrop-blur hover:border-lime-400/50",initial:{opacity:0,scale:.8},animate:{opacity:1,scale:1},exit:{opacity:0,scale:.8},onClick:()=>scrollTo({top:0,behavior:"smooth"}),"aria-label":"Voltar ao topo",children:c.jsx(Ob,{size:20})})})]})})}function rC({sections:e,offset:t=0}){var a;const[o,n]=C.useState((a=e[0])==null?void 0:a.id);return C.useEffect(()=>{const s=new IntersectionObserver(r=>{const i=r.filter(l=>l.isIntersecting).sort((l,u)=>l.boundingClientRect.top-u.boundingClientRect.top)[0];i&&n(i.target.id)},{rootMargin:"-20% 0px -70% 0px"});return e.forEach(r=>{const i=document.getElementById(r.id);i&&s.observe(i)}),()=>s.disconnect()},[e]),c.jsx("ul",{className:"space-y-0.5 border-l border-white/10 hairline",children:e.map((s,r)=>c.jsx("li",{children:c.jsxs("button",{onClick:()=>{var i;return(i=document.getElementById(s.id))==null?void 0:i.scrollIntoView({behavior:"smooth"})},className:`-ml-px block border-l-2 py-1.5 pl-3 text-left text-[.8rem] leading-snug transition ${o===s.id?"border-lime-400 text-white":"border-transparent text-mist-400 hover:text-mist-200"}`,children:[c.jsx("span",{className:"mr-1.5 font-mono text-[.65rem] text-lime-400/80",children:String(r+1+t).padStart(2,"0")}),s.title]})},s.id))})}function iC(){return C.useEffect(()=>{document.documentElement.classList.remove("reading"),window.scrollTo(0,0)},[]),c.jsx(Yu.Provider,{value:!0,children:c.jsxs("div",{className:"bg-ink-950",children:[c.jsxs("div",{className:"no-print sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-white/10 bg-ink-900/90 px-4 py-3 backdrop-blur",children:[c.jsxs("button",{onClick:()=>history.length>1?history.back():ie(""),className:"inline-flex items-center gap-2 text-sm font-semibold text-mist-200 hover:text-lime-400",children:[c.jsx(Qu,{size:16}),"Voltar"]}),c.jsxs("span",{className:"hidden text-sm text-mist-400 sm:block",children:["Na janela de impressão, escolha ",c.jsx("b",{className:"text-white",children:"Salvar como PDF"})," e ative ",c.jsx("b",{className:"text-white",children:"Gráficos de fundo"}),"."]}),c.jsxs("button",{onClick:()=>window.print(),className:"inline-flex items-center gap-2 rounded-full bg-lime-400 px-4 py-2 text-sm font-bold text-ink-950",children:[c.jsx(Og,{size:16}),"Imprimir / PDF"]})]}),c.jsxs("section",{className:"print-page glow-bg relative flex min-h-[297mm] flex-col justify-between overflow-hidden p-[18mm]",children:[c.jsx("div",{className:"absolute inset-[8mm] rounded-[10mm] border border-white/10"}),c.jsx("div",{className:"relative font-mono text-xs tracking-[.3em] text-lime-400",children:"EDIÇÃO 2026 · MANUAL DE NEGÓCIOS PARA JOVENS"}),c.jsxs("div",{className:"relative",children:[c.jsx("div",{className:"font-display text-[34mm] font-extrabold leading-[.88] tracking-tight text-white",children:"A GERAÇÃO"}),c.jsx("div",{className:"font-serif text-[30mm] italic leading-none text-gradient",children:"do dinheiro"}),c.jsxs("p",{className:"mt-8 max-w-[140mm] text-[5.2mm] leading-relaxed text-mist-200",children:[c.jsx("b",{className:"text-white",children:"10 maneiras inteligentes de ganhar dinheiro sendo adolescente em 2026"})," — planos de negócio simplificados, ferramentas reais, preços, roteiros de abordagem e um plano de 30 dias."]})]}),c.jsxs("div",{className:"relative flex items-end justify-between text-sm text-mist-400",children:[c.jsx("span",{children:"E-book interativo"}),c.jsx("span",{className:"font-mono",children:"geração do dinheiro"})]})]}),c.jsxs("section",{className:"print-page min-h-[297mm] p-[18mm]",children:[c.jsx("div",{className:"font-mono text-xs tracking-[.3em] text-lime-400",children:"SUMÁRIO"}),c.jsx("div",{className:"mt-8 space-y-3",children:le.map(e=>c.jsxs("div",{className:"flex items-center gap-4 border-b border-white/[.07] pb-3",children:[c.jsx("span",{className:"flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-emerald-400",children:c.jsx(rn,{name:e.icon,size:16})}),c.jsx("span",{className:"w-24 font-mono text-xs tracking-[.15em] text-lime-400",children:e.label.toUpperCase()}),c.jsx("span",{className:"flex-1 font-display font-bold text-white",children:e.title})]},e.slug))})]}),le.map(e=>c.jsxs("section",{className:"print-page px-[16mm] pb-[14mm] pt-[16mm]",children:[c.jsxs("div",{className:"flex items-center gap-3",children:[c.jsx("span",{className:"flex h-10 w-10 items-center justify-center rounded-xl border border-lime-400/30 bg-lime-400/10 text-lime-400",children:c.jsx(rn,{name:e.icon,size:19})}),c.jsx("span",{className:"font-mono text-xs tracking-[.22em] text-lime-400",children:e.label.toUpperCase()})]}),c.jsx("h1",{className:"mt-5 font-display text-[11mm] font-extrabold leading-[1.05] tracking-tight text-white",children:e.title}),c.jsx("p",{className:"mt-3 font-serif text-[6mm] italic leading-snug text-mist-300",children:e.subtitle}),c.jsx("div",{className:"mt-6 h-[3px] w-24 rounded bg-gradient-to-r from-emerald-500 to-lime-400"}),c.jsx("div",{className:"max-w-none [&_.pt-16]:pt-10",children:c.jsx(Fg,{c:e})})]},e.slug))]})})}function lC(){const{page:e,arg:t}=Kk(),o=ka(),[n,a]=C.useState(()=>e===""&&!sessionStorage.getItem("gd:intro")&&!new URLSearchParams(location.search).has("semabertura")),s=C.useCallback(()=>{sessionStorage.setItem("gd:intro","1"),a(!1)},[]);C.useEffect(()=>{document.documentElement.classList.toggle("reading",o.reading&&e==="cap")},[o.reading,e]),C.useEffect(()=>{e!=="cap"&&window.scrollTo(0,0)},[e]);let r;return e==="cap"&&Ig(t)?r=c.jsx(sC,{slug:t}):e==="sumario"?r=c.jsx(nC,{}):e==="imprimir"?r=c.jsx(iC,{}):r=c.jsx(tC,{}),c.jsxs("div",{className:"grain",children:[n&&c.jsx(Nb,{onDone:s}),c.jsx(Qo,{mode:"wait",children:c.jsx(I.div,{initial:{opacity:0},animate:{opacity:1},exit:{opacity:0},transition:{duration:.35},children:r},e==="cap"?"cap":e)})]})}si.createRoot(document.getElementById("root")).render(c.jsx(av.StrictMode,{children:c.jsx(lC,{})}));
