import{g as V}from"./chunk-DXVQPAML.js";import{a as ie}from"./chunk-QCWFMARH.js";import{f as re}from"./chunk-YETOYR7V.js";import"./chunk-DS5IJ6EJ.js";import"./chunk-CX5CF24V.js";import"./chunk-LONZA34H.js";import{a as ne}from"./chunk-P5SVSAU2.js";import{a as oe}from"./chunk-CO3EZK3G.js";import{a as ae}from"./chunk-ZEPOYAOF.js";import{b as Y,c as K,d as O,e as J,f as Q,g as Z,h as $,j as ee,k as te}from"./chunk-UU55XV47.js";import{Ab as P,Bb as p,Ca as d,Db as W,Gd as x,Hb as g,I as w,Ib as c,Jb as f,Kd as j,L as T,Lb as A,Ma as E,N as l,Oa as R,Pa as q,Pd as G,Qa as F,T as C,U as I,Ud as X,Za as k,_ as D,_a as z,_b as h,cb as s,cc as v,da as m,db as a,eb as r,fa as M,fb as S,fc as b,ha as N,mb as B,ob as y,pb as _,qd as L,xd as H,zd as U}from"./chunk-3S35JR2G.js";var de=`
    .p-textarea {
        font-family: inherit;
        font-feature-settings: inherit;
        font-size: 1rem;
        color: dt('textarea.color');
        background: dt('textarea.background');
        padding-block: dt('textarea.padding.y');
        padding-inline: dt('textarea.padding.x');
        border: 1px solid dt('textarea.border.color');
        transition:
            background dt('textarea.transition.duration'),
            color dt('textarea.transition.duration'),
            border-color dt('textarea.transition.duration'),
            outline-color dt('textarea.transition.duration'),
            box-shadow dt('textarea.transition.duration');
        appearance: none;
        border-radius: dt('textarea.border.radius');
        outline-color: transparent;
        box-shadow: dt('textarea.shadow');
    }

    .p-textarea:enabled:hover {
        border-color: dt('textarea.hover.border.color');
    }

    .p-textarea:enabled:focus {
        border-color: dt('textarea.focus.border.color');
        box-shadow: dt('textarea.focus.ring.shadow');
        outline: dt('textarea.focus.ring.width') dt('textarea.focus.ring.style') dt('textarea.focus.ring.color');
        outline-offset: dt('textarea.focus.ring.offset');
    }

    .p-textarea.p-invalid {
        border-color: dt('textarea.invalid.border.color');
    }

    .p-textarea.p-variant-filled {
        background: dt('textarea.filled.background');
    }

    .p-textarea.p-variant-filled:enabled:hover {
        background: dt('textarea.filled.hover.background');
    }

    .p-textarea.p-variant-filled:enabled:focus {
        background: dt('textarea.filled.focus.background');
    }

    .p-textarea:disabled {
        opacity: 1;
        background: dt('textarea.disabled.background');
        color: dt('textarea.disabled.color');
    }

    .p-textarea::placeholder {
        color: dt('textarea.placeholder.color');
    }

    .p-textarea.p-invalid::placeholder {
        color: dt('textarea.invalid.placeholder.color');
    }

    .p-textarea-fluid {
        width: 100%;
    }

    .p-textarea-resizable {
        overflow: hidden;
        resize: none;
    }

    .p-textarea-sm {
        font-size: dt('textarea.sm.font.size');
        padding-block: dt('textarea.sm.padding.y');
        padding-inline: dt('textarea.sm.padding.x');
    }

    .p-textarea-lg {
        font-size: dt('textarea.lg.font.size');
        padding-block: dt('textarea.lg.padding.y');
        padding-inline: dt('textarea.lg.padding.x');
    }
`;var ce=`
    ${de}

    /* For PrimeNG */
    .p-textarea.ng-invalid.ng-dirty {
        border-color: dt('textarea.invalid.border.color');
    }
    .p-textarea.ng-invalid.ng-dirty::placeholder {
        color: dt('textarea.invalid.placeholder.color');
    }
`,fe={root:({instance:t})=>["p-textarea p-component",{"p-filled":t.$filled(),"p-textarea-resizable ":t.autoResize,"p-variant-filled":t.$variant()==="filled","p-textarea-fluid":t.hasFluid,"p-inputfield-sm p-textarea-sm":t.pSize==="small","p-textarea-lg p-inputfield-lg":t.pSize==="large","p-invalid":t.invalid()}]},le=(()=>{class t extends H{name="textarea";style=ce;classes=fe;static \u0275fac=(()=>{let i;return function(o){return(i||(i=N(t)))(o||t)}})();static \u0275prov=w({token:t,factory:t.\u0275fac})}return t})();var se=new T("TEXTAREA_INSTANCE"),pe=(()=>{class t extends te{componentName="Textarea";bindDirectiveInstance=l(x,{self:!0});$pcTextarea=l(se,{optional:!0,skipSelf:!0})??void 0;pTextareaPT=v();pTextareaUnstyled=v();autoResize;pSize;variant=v();fluid=v(void 0,{transform:b});invalid=v(void 0,{transform:b});$variant=h(()=>this.variant()||this.config.inputStyle()||this.config.inputVariant());onResize=new D;ngControlSubscription;_componentStyle=l(le);ngControl=l(K,{optional:!0,self:!0});pcFluid=l(j,{optional:!0,host:!0,skipSelf:!0});get hasFluid(){return this.fluid()??!!this.pcFluid}constructor(){super(),M(()=>{let i=this.pTextareaPT();i&&this.directivePT.set(i)}),M(()=>{this.pTextareaUnstyled()&&this.directiveUnstyled.set(this.pTextareaUnstyled())})}onInit(){this.ngControl&&(this.ngControlSubscription=this.ngControl.valueChanges.subscribe(()=>{this.updateState()}))}onAfterViewInit(){this.autoResize&&this.resize(),this.cd.detectChanges()}onAfterViewChecked(){this.bindDirectiveInstance.setAttrs(this.ptms(["host","root"])),this.autoResize&&this.resize(),this.writeModelValue(this.ngControl?.value??this.el.nativeElement.value)}onInput(i){this.writeModelValue(i.target?.value),this.updateState()}resize(i){this.el.nativeElement.style.height="auto",this.el.nativeElement.style.height=this.el.nativeElement.scrollHeight+"px",parseFloat(this.el.nativeElement.style.height)>=parseFloat(this.el.nativeElement.style.maxHeight)?(this.el.nativeElement.style.overflowY="scroll",this.el.nativeElement.style.height=this.el.nativeElement.style.maxHeight):this.el.nativeElement.style.overflow="hidden",this.onResize.emit(i||{})}updateState(){this.autoResize&&this.resize()}onDestroy(){this.ngControlSubscription&&this.ngControlSubscription.unsubscribe()}static \u0275fac=function(e){return new(e||t)};static \u0275dir=R({type:t,selectors:[["","pTextarea",""],["","pInputTextarea",""]],hostVars:2,hostBindings:function(e,o){e&1&&y("input",function(me){return o.onInput(me)}),e&2&&P(o.cx("root"))},inputs:{pTextareaPT:[1,"pTextareaPT"],pTextareaUnstyled:[1,"pTextareaUnstyled"],autoResize:[2,"autoResize","autoResize",b],pSize:"pSize",variant:[1,"variant"],fluid:[1,"fluid"],invalid:[1,"invalid"]},outputs:{onResize:"onResize"},features:[A([le,{provide:se,useExisting:t},{provide:U,useExisting:t}]),q([x]),F]})}return t})();function he(t,u){if(t&1){let i=B();a(0,"p-message",14),p(1),a(2,"a",16),y("click",function(){C(i);let o=_();return I(o.requestShortage())}),p(3,"Request only the shortage"),r()()}if(t&2){let i=_();d(),W("Stock is low. You need ",i.store.show(i.materialId(),i.shortage())," more. ")}}var ue=class t{store=l(X);router=l(V);toast=l(L);today=new Date;siteId=m(this.store.mySites()[0].id);materialId=m("steel");qty=m(1);unit=m("Ton");neededBy=m(null);reason=m("");units=h(()=>this.store.material(this.materialId())?.units??[]);needed=h(()=>this.store.toBase(this.materialId(),this.qty(),this.unit()));available=h(()=>this.store.available(this.siteId(),this.materialId()));shortage=h(()=>Math.max(0,this.needed()-this.available()));requestShortage(){this.qty.set(this.shortage()/(this.units().find(u=>u.unit===this.unit())?.factor??1)),this.reason.update(u=>u||"Shortage for next stage")}submit(){if(this.needed()<=0||!this.neededBy())return;let u=this.store.submitRequest({siteId:this.siteId(),materialId:this.materialId(),qty:this.needed(),neededBy:this.neededBy(),reason:this.reason()});this.toast.add({severity:"success",summary:"Request sent to owner",detail:`${u} is Pending`}),this.router.navigateByUrl("/site/requests")}static \u0275fac=function(i){return new(i||t)};static \u0275cmp=E({type:t,selectors:[["app-request-form"]],decls:33,vars:17,consts:[[1,"card","mx-auto","grid","max-w-3xl","gap-4",3,"ngSubmit"],[1,"grid","gap-4","sm:grid-cols-2"],[1,"lbl"],["name","site","optionLabel","name","optionValue","id","appendTo","body",1,"w-full",3,"ngModelChange","options","ngModel"],["name","mat","optionLabel","name","optionValue","id","appendTo","body",1,"w-full",3,"ngModelChange","onChange","options","ngModel"],[1,"grid","grid-cols-3","gap-3"],["label","Available",3,"value"],["label","Needed",3,"value"],["label","Shortage",3,"value","tone"],[1,"grid","gap-4","sm:grid-cols-3"],["name","qty",1,"w-full",3,"ngModelChange","ngModel","min"],["name","unit","optionLabel","unit","optionValue","unit","appendTo","body",1,"w-full",3,"ngModelChange","options","ngModel"],["name","date","dateFormat","dd-M-yy","appendTo","body",1,"w-full",3,"ngModelChange","ngModel","minDate"],["pTextarea","","name","reason","rows","2",1,"w-full",3,"ngModelChange","ngModel"],["severity","warn"],["type","submit","label","Submit Request","size","large","styleClass","w-full !py-4 !text-lg",3,"disabled"],[1,"cursor-pointer","font-bold","underline",3,"click"]],template:function(i,e){i&1&&(a(0,"form",0),y("ngSubmit",function(){return e.submit()}),a(1,"div",1)(2,"div")(3,"label",2),p(4,"Site"),r(),a(5,"p-select",3),f("ngModelChange",function(n){return c(e.siteId,n)||(e.siteId=n),n}),r()(),a(6,"div")(7,"label",2),p(8,"Select material"),r(),a(9,"p-select",4),f("ngModelChange",function(n){return c(e.materialId,n)||(e.materialId=n),n}),y("onChange",function(){return e.unit.set(e.units()[0].unit)}),r()()(),a(10,"div",5),S(11,"app-kpi",6)(12,"app-kpi",7)(13,"app-kpi",8),r(),a(14,"div",9)(15,"div")(16,"label",2),p(17,"Required quantity"),r(),a(18,"p-inputnumber",10),f("ngModelChange",function(n){return c(e.qty,n)||(e.qty=n),n}),r()(),a(19,"div")(20,"label",2),p(21,"Unit"),r(),a(22,"p-select",11),f("ngModelChange",function(n){return c(e.unit,n)||(e.unit=n),n}),r()(),a(23,"div")(24,"label",2),p(25,"Required date"),r(),a(26,"p-datepicker",12),f("ngModelChange",function(n){return c(e.neededBy,n)||(e.neededBy=n),n}),r()()(),a(27,"div")(28,"label",2),p(29,"Reason / Remarks"),r(),a(30,"textarea",13),f("ngModelChange",function(n){return c(e.reason,n)||(e.reason=n),n}),r()(),k(31,he,4,1,"p-message",14),S(32,"p-button",15),r()),i&2&&(d(5),s("options",e.store.mySites()),g("ngModel",e.siteId),d(4),s("options",e.store.materials()),g("ngModel",e.materialId),d(2),s("value",e.store.show(e.materialId(),e.available())),d(),s("value",e.store.show(e.materialId(),e.needed())),d(),s("value",e.store.show(e.materialId(),e.shortage()))("tone",e.shortage()>0?"text-bad":"text-ok"),d(5),g("ngModel",e.qty),s("min",0),d(4),s("options",e.units()),g("ngModel",e.unit),d(4),g("ngModel",e.neededBy),s("minDate",e.today),d(4),g("ngModel",e.reason),d(),z(e.shortage()>0?31:-1),d(),s("disabled",e.needed()<=0||!e.neededBy()))},dependencies:[ee,$,Y,O,J,Z,Q,G,ie,ae,ne,re,pe,oe],encapsulation:2})};export{ue as RequestForm};
