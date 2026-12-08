import{a as ue}from"./chunk-M246732I.js";import{a as Se}from"./chunk-HQJXJINN.js";import{a as _e}from"./chunk-L7JSRG5F.js";import{b as ge,c as he,d as fe,g as ye,h as be,i as ve,j as xe,k as we,m as V}from"./chunk-OY42G7YX.js";import{a as ce}from"./chunk-VDSUECFI.js";import"./chunk-HYXGTUAQ.js";import"./chunk-PQT224EL.js";import{b as ne,c as ae,d as re,e as oe,f as le,g as de,h as se,j as pe,k as me}from"./chunk-NQXIW7EC.js";import"./chunk-3E3LKMM3.js";import{$b as u,Ab as X,Ad as Z,Bb as o,Ca as r,Cb as g,Cd as $,Db as q,Hb as x,I as P,Ib as w,Jb as S,Jd as R,L as A,Lb as Y,Ma as U,Mb as k,N as h,Nd as ee,Oa as H,Pa as j,Qa as O,Ra as G,Sd as te,T as f,U as y,Vb as B,Wa as Q,Xb as z,Xd as ie,Yb as C,Za as E,_ as W,_a as T,cb as d,da as b,db as n,dc as M,eb as i,fa as N,fb as m,gc as I,ha as L,mb as D,ob as _,pb as v,td as J,uc as K,wb as F}from"./chunk-36Z2XDM6.js";var Me=`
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
`;var Re=`
    ${Me}

    /* For PrimeNG */
    .p-textarea.ng-invalid.ng-dirty {
        border-color: dt('textarea.invalid.border.color');
    }
    .p-textarea.ng-invalid.ng-dirty::placeholder {
        color: dt('textarea.invalid.placeholder.color');
    }
`,Ne={root:({instance:a})=>["p-textarea p-component",{"p-filled":a.$filled(),"p-textarea-resizable ":a.autoResize,"p-variant-filled":a.$variant()==="filled","p-textarea-fluid":a.hasFluid,"p-inputfield-sm p-textarea-sm":a.pSize==="small","p-textarea-lg p-inputfield-lg":a.pSize==="large","p-invalid":a.invalid()}]},Ee=(()=>{class a extends Z{name="textarea";style=Re;classes=Ne;static \u0275fac=(()=>{let t;return function(p){return(t||(t=L(a)))(p||a)}})();static \u0275prov=P({token:a,factory:a.\u0275fac})}return a})();var Te=new A("TEXTAREA_INSTANCE"),qe=(()=>{class a extends me{componentName="Textarea";bindDirectiveInstance=h(R,{self:!0});$pcTextarea=h(Te,{optional:!0,skipSelf:!0})??void 0;pTextareaPT=M();pTextareaUnstyled=M();autoResize;pSize;variant=M();fluid=M(void 0,{transform:I});invalid=M(void 0,{transform:I});$variant=u(()=>this.variant()||this.config.inputStyle()||this.config.inputVariant());onResize=new W;ngControlSubscription;_componentStyle=h(Ee);ngControl=h(ae,{optional:!0,self:!0});pcFluid=h(ee,{optional:!0,host:!0,skipSelf:!0});get hasFluid(){return this.fluid()??!!this.pcFluid}constructor(){super(),N(()=>{let t=this.pTextareaPT();t&&this.directivePT.set(t)}),N(()=>{this.pTextareaUnstyled()&&this.directiveUnstyled.set(this.pTextareaUnstyled())})}onInit(){this.ngControl&&(this.ngControlSubscription=this.ngControl.valueChanges.subscribe(()=>{this.updateState()}))}onAfterViewInit(){this.autoResize&&this.resize(),this.cd.detectChanges()}onAfterViewChecked(){this.bindDirectiveInstance.setAttrs(this.ptms(["host","root"])),this.autoResize&&this.resize(),this.writeModelValue(this.ngControl?.value??this.el.nativeElement.value)}onInput(t){this.writeModelValue(t.target?.value),this.updateState()}resize(t){this.el.nativeElement.style.height="auto",this.el.nativeElement.style.height=this.el.nativeElement.scrollHeight+"px",parseFloat(this.el.nativeElement.style.height)>=parseFloat(this.el.nativeElement.style.maxHeight)?(this.el.nativeElement.style.overflowY="scroll",this.el.nativeElement.style.height=this.el.nativeElement.style.maxHeight):this.el.nativeElement.style.overflow="hidden",this.onResize.emit(t||{})}updateState(){this.autoResize&&this.resize()}onDestroy(){this.ngControlSubscription&&this.ngControlSubscription.unsubscribe()}static \u0275fac=function(e){return new(e||a)};static \u0275dir=H({type:a,selectors:[["","pTextarea",""],["","pInputTextarea",""]],hostVars:2,hostBindings:function(e,p){e&1&&_("input",function(l){return p.onInput(l)}),e&2&&X(p.cx("root"))},inputs:{pTextareaPT:[1,"pTextareaPT"],pTextareaUnstyled:[1,"pTextareaUnstyled"],autoResize:[2,"autoResize","autoResize",I],pSize:"pSize",variant:[1,"variant"],fluid:[1,"fluid"],invalid:[1,"invalid"]},outputs:{onResize:"onResize"},features:[Y([Ee,{provide:Te,useExisting:a},{provide:$,useExisting:a}]),j([R]),O]})}return a})();var De=()=>[5,10,25,50],Fe=()=>["_q"];function ke(a,s){a&1&&(n(0,"small",22),o(1,"Enter a reason. The owner needs it to approve a request beyond budget."),i())}function Be(a,s){if(a&1){let t=D();n(0,"p-message",23),o(1),n(2,"a",31),_("click",function(){f(t);let p=v();return y(p.requestShortage())}),o(3,"Request only the shortage"),i()()}if(a&2){let t=v();r(),q("Stock is low. You need ",t.store.show(t.materialId(),t.shortage())," more. ")}}function ze(a,s){a&1&&(n(0,"p-message",32),o(1,"Within budget: this request will be approved immediately."),i())}function Ve(a,s){if(a&1&&(n(0,"p-message",33),o(1),i()),a&2){let t=v(2);r(),q("Beyond budget by ",t.store.money(t.value()-t.left()),": this request goes to the owner for approval.")}}function Pe(a,s){if(a&1&&E(0,ze,2,0,"p-message",32)(1,Ve,2,1,"p-message",33),a&2){let t=v();T(t.within()?0:1)}}function Ae(a,s){if(a&1&&(n(0,"tr")(1,"th"),o(2,"Request"),i(),n(3,"th"),o(4,"Requested on"),i(),n(5,"th"),o(6,"Site"),i(),n(7,"th"),o(8,"Material"),i(),n(9,"th"),o(10,"Quantity"),i(),n(11,"th"),o(12,"Value"),i(),n(13,"th"),o(14,"Required by"),i(),n(15,"th"),o(16,"Status"),i(),n(17,"th"),o(18,"Approved by"),i(),n(19,"th"),o(20,"Reason"),i(),n(21,"th"),o(22,"Owner remarks"),i()(),n(23,"tr")(24,"th"),m(25,"app-col-filter",34),i(),n(26,"th"),m(27,"app-col-filter",35),i(),n(28,"th"),m(29,"app-col-filter",36),i(),n(30,"th"),m(31,"app-col-filter",37),i(),n(32,"th"),m(33,"app-col-filter",38),i(),n(34,"th"),m(35,"app-col-filter",39),i(),n(36,"th"),m(37,"app-col-filter",40),i(),n(38,"th"),m(39,"app-col-filter",41),i(),n(40,"th"),m(41,"app-col-filter",42),i(),n(42,"th"),m(43,"app-col-filter",43),i(),n(44,"th"),m(45,"app-col-filter",44),i()()),a&2){v();let t=F(46);r(25),d("table",t),r(2),d("table",t),r(2),d("table",t),r(2),d("table",t),r(2),d("table",t),r(2),d("table",t),r(2),d("table",t),r(2),d("table",t),r(2),d("table",t),r(2),d("table",t),r(2),d("table",t)}}function We(a,s){if(a&1&&(n(0,"tr")(1,"td"),o(2),i(),n(3,"td"),o(4),B(5,"date"),i(),n(6,"td"),o(7),i(),n(8,"td"),o(9),i(),n(10,"td",45),o(11),i(),n(12,"td",45),o(13),i(),n(14,"td"),o(15),B(16,"date"),i(),n(17,"td"),m(18,"app-status-tag",46),i(),n(19,"td"),o(20),i(),n(21,"td"),o(22),i(),n(23,"td"),o(24),i()()),a&2){let t=s.$implicit,e=v();r(2),g(t.id),r(2),g(z(5,11,t.requestedAt,"dd-MMM-yyyy HH:mm")),r(3),g(e.store.siteName(t.siteId)),r(2),g(e.store.materialName(t.materialId)),r(2),g(e.store.show(t.materialId,t.qty)),r(2),g(e.store.money(t.qty*t.rate)),r(2),g(z(16,14,t.neededBy,"dd-MMM-yyyy")),r(3),d("value",t.status),r(2),g(e.store.approvalText(t)),r(2),g(t.reason),r(2),g(t.ownerRemarks)}}function Le(a,s){if(a&1&&(n(0,"tr")(1,"td",47),o(2),i()()),a&2){let t=v();r(2),g(t.range()?"No entries for these dates":"No entries found")}}var Ce=class a{store=h(ie);toast=h(J);today=new Date;siteId=b(this.store.mySites()[0].id);materialId=b("steel");qty=b(1);unit=b("Ton");neededBy=b(null);reason=b("");units=u(()=>this.store.material(this.materialId())?.units??[]);needed=u(()=>this.store.toBase(this.materialId(),this.qty(),this.unit()));available=u(()=>this.store.available(this.siteId(),this.materialId()));shortage=u(()=>Math.max(0,this.needed()-this.available()));rate=u(()=>this.store.material(this.materialId())?.rate??0);baseUnit=u(()=>this.store.material(this.materialId())?.baseUnit??"");value=u(()=>this.needed()*this.rate());left=u(()=>this.store.remaining(this.siteId()));within=u(()=>this.rate()>0&&this.value()<=this.left());reasonRequired=u(()=>this.needed()>0&&!this.within());submitTried=b(!1);reasonMissing=u(()=>this.submitTried()&&this.reasonRequired()&&!this.reason().trim());range=b(null);history=u(()=>{let s=this.store.mySites().map(e=>e.id),t=this.store.requests().filter(e=>s.includes(e.siteId)&&ve(e.requestedAt,this.range())).sort((e,p)=>p.requestedAt.getTime()-e.requestedAt.getTime());return we(t,e=>({id:e.id,date:V(e.requestedAt),site:this.store.siteName(e.siteId),material:this.store.materialName(e.materialId),qty:this.store.show(e.materialId,e.qty),value:this.store.money(e.qty*e.rate),needed:V(e.neededBy),status:e.status,approval:this.store.approvalText(e),reason:e.reason,remarks:e.ownerRemarks}))});requestShortage(){this.qty.set(this.shortage()/(this.units().find(s=>s.unit===this.unit())?.factor??1)),this.reason.update(s=>s||"Shortage for next stage")}submit(){if(this.needed()<=0||!this.neededBy())return;if(this.reasonRequired()&&!this.reason().trim()){this.submitTried.set(!0);return}let{id:s,autoApproved:t}=this.store.submitRequest({siteId:this.siteId(),materialId:this.materialId(),qty:this.needed(),neededBy:this.neededBy(),reason:this.reason().trim()});this.toast.add({severity:"success",summary:t?"Approved: within budget":"Sent to owner",detail:`${s} is ${t?"Approved":"Pending"}`}),this.qty.set(1),this.neededBy.set(null),this.reason.set(""),this.submitTried.set(!1)}static \u0275fac=function(t){return new(t||a)};static \u0275cmp=U({type:a,selectors:[["app-request-form"]],decls:53,vars:44,consts:[["dt",""],["header",""],["body",""],["emptymessage",""],[1,"card","mx-auto","grid","max-w-3xl","gap-4",3,"ngSubmit"],[1,"grid","gap-4","sm:grid-cols-2"],[1,"lbl"],["name","site","optionLabel","name","optionValue","id","appendTo","body",1,"w-full",3,"ngModelChange","options","ngModel"],["name","mat","optionLabel","name","optionValue","id","appendTo","body",1,"w-full",3,"ngModelChange","onChange","options","ngModel"],[1,"grid","grid-cols-3","gap-3"],["label","Available",3,"value"],["label","Needed",3,"value"],["label","Shortage",3,"value","tone"],["label","Budget left",3,"value","tone"],[3,"label","value"],["label","Left after request",3,"value","tone"],[1,"grid","gap-4","sm:grid-cols-3"],["name","qty",1,"w-full",3,"ngModelChange","ngModel","min"],["name","unit","optionLabel","unit","optionValue","unit","appendTo","body",1,"w-full",3,"ngModelChange","options","ngModel"],["name","date","dateFormat","dd-M-yy","appendTo","body",1,"w-full",3,"ngModelChange","ngModel","minDate"],["for","reason",1,"lbl"],["pTextarea","","id","reason","name","reason","rows","2",1,"w-full",3,"ngModelChange","ngModel","invalid"],["role","alert",1,"mt-1","block","text-bad"],["severity","warn"],["type","submit","size","large","styleClass","w-full !py-4 !text-lg",3,"label","disabled"],[1,"card","mt-6"],[1,"card-title"],[1,"mb-3","flex","flex-wrap","items-center","justify-between","gap-3"],["styleClass","w-full","inputStyleClass","w-full","selectionMode","range","dateFormat","dd-M-yy","placeholder","Requested date: from - to","ariaLabel","Requested date: from - to","appendTo","body",1,"w-full","sm:w-72",3,"ngModelChange","ngModel","showIcon","showButtonBar","readonlyInput"],[3,"table"],["currentPageReportTemplate","Showing {first} to {last} of {totalRecords} records","size","small",3,"showGridlines","paginator","showCurrentPageReport","rows","rowsPerPageOptions","globalFilterFields","value","scrollable"],[1,"cursor-pointer","font-bold","underline",3,"click"],["severity","success"],["severity","error"],["field","id",3,"table"],["field","date",3,"table"],["field","site",3,"table"],["field","material",3,"table"],["field","qty",3,"table"],["field","value",3,"table"],["field","needed",3,"table"],["field","status",3,"table"],["field","approval",3,"table"],["field","reason",3,"table"],["field","remarks",3,"table"],[1,"text-right"],[3,"value"],["colspan","99"]],template:function(t,e){if(t&1){let p=D();n(0,"form",4),_("ngSubmit",function(){return e.submit()}),n(1,"div",5)(2,"div")(3,"label",6),o(4,"Site"),i(),n(5,"p-select",7),S("ngModelChange",function(l){return f(p),w(e.siteId,l)||(e.siteId=l),y(l)}),i()(),n(6,"div")(7,"label",6),o(8,"Select material"),i(),n(9,"p-select",8),S("ngModelChange",function(l){return f(p),w(e.materialId,l)||(e.materialId=l),y(l)}),_("onChange",function(){return e.unit.set(e.units()[0].unit)}),i()()(),n(10,"div",9),m(11,"app-kpi",10)(12,"app-kpi",11)(13,"app-kpi",12),i(),n(14,"div",9),m(15,"app-kpi",13)(16,"app-kpi",14)(17,"app-kpi",15),i(),n(18,"div",16)(19,"div")(20,"label",6),o(21,"Required quantity"),i(),n(22,"p-inputnumber",17),S("ngModelChange",function(l){return f(p),w(e.qty,l)||(e.qty=l),y(l)}),i()(),n(23,"div")(24,"label",6),o(25,"Unit"),i(),n(26,"p-select",18),S("ngModelChange",function(l){return f(p),w(e.unit,l)||(e.unit=l),y(l)}),i()(),n(27,"div")(28,"label",6),o(29,"Required date"),i(),n(30,"p-datepicker",19),S("ngModelChange",function(l){return f(p),w(e.neededBy,l)||(e.neededBy=l),y(l)}),i()()(),n(31,"div")(32,"label",20),o(33),i(),n(34,"textarea",21),S("ngModelChange",function(l){return f(p),w(e.reason,l)||(e.reason=l),y(l)}),i(),E(35,ke,2,0,"small",22),i(),E(36,Be,4,1,"p-message",23),E(37,Pe,2,1),m(38,"p-button",24),i(),n(39,"section",25)(40,"h2",26),o(41,"My previous indent requests"),i(),n(42,"div",27)(43,"p-datepicker",28),S("ngModelChange",function(l){return f(p),w(e.range,l)||(e.range=l),y(l)}),i(),m(44,"app-table-search",29),i(),n(45,"p-table",30,0),G(47,Ae,46,11,"ng-template",null,1,C)(49,We,25,17,"ng-template",null,2,C)(51,Le,3,1,"ng-template",null,3,C),i()()}if(t&2){let p=F(46);r(5),d("options",e.store.mySites()),x("ngModel",e.siteId),r(4),d("options",e.store.materials()),x("ngModel",e.materialId),r(2),d("value",e.store.show(e.materialId(),e.available())),r(),d("value",e.store.show(e.materialId(),e.needed())),r(),d("value",e.store.show(e.materialId(),e.shortage()))("tone",e.shortage()>0?"text-bad":"text-ok"),r(2),d("value",e.store.money(e.left()))("tone",e.left()<0?"text-bad":"text-navy"),r(),d("label","This request @ \u20B9"+e.rate()+" per "+e.baseUnit())("value",e.store.money(e.value())),r(),d("value",e.store.money(e.left()-e.value()))("tone",e.within()?"text-ok":"text-bad"),r(5),x("ngModel",e.qty),d("min",0),r(4),d("options",e.units()),x("ngModel",e.unit),r(4),x("ngModel",e.neededBy),d("minDate",e.today),r(3),q("Reason / Remarks",e.reasonRequired()?" (required: beyond budget)":""),r(),x("ngModel",e.reason),d("invalid",e.reasonMissing()),Q("aria-required",e.reasonRequired()),r(),T(e.reasonMissing()?35:-1),r(),T(e.shortage()>0?36:-1),r(),T(e.needed()>0?37:-1),r(),d("label",e.within()?"Submit Request":"Send for Owner Approval")("disabled",e.needed()<=0||!e.neededBy()),r(5),x("ngModel",e.range),d("showIcon",!0)("showButtonBar",!0)("readonlyInput",!0),r(),d("table",p),r(),d("showGridlines",!0)("paginator",!0)("showCurrentPageReport",!0)("rows",10)("rowsPerPageOptions",k(42,De))("globalFilterFields",k(43,Fe))("value",e.history())("scrollable",!0)}},dependencies:[pe,se,ne,re,oe,de,le,te,ge,ce,ue,he,qe,Se,ye,fe,_e,xe,be,K],encapsulation:2})};export{Ce as RequestForm};
