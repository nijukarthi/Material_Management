import{Ab as c,Bb as S,Bd as H,Ca as r,Cb as A,Cd as K,I as h,Id as d,L as C,Lb as E,Ma as g,N as l,Pa as I,Qa as k,Ra as s,Wa as M,_b as F,cb as i,cc as j,db as y,eb as v,fb as u,fc as P,ha as f,jb as D,kb as w,oc as z,pb as m,qb as x,qc as R,rb as N,sb as B,sc as Q,ub as T,vb as b,vc as q,wd as O,xd as V,zd as G}from"./chunk-VE6TXQVN.js";var L=`
    .p-tag {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        background: dt('tag.primary.background');
        color: dt('tag.primary.color');
        font-size: dt('tag.font.size');
        font-weight: dt('tag.font.weight');
        padding: dt('tag.padding');
        border-radius: dt('tag.border.radius');
        gap: dt('tag.gap');
    }

    .p-tag-icon {
        font-size: dt('tag.icon.size');
        width: dt('tag.icon.size');
        height: dt('tag.icon.size');
    }

    .p-tag-rounded {
        border-radius: dt('tag.rounded.border.radius');
    }

    .p-tag-success {
        background: dt('tag.success.background');
        color: dt('tag.success.color');
    }

    .p-tag-info {
        background: dt('tag.info.background');
        color: dt('tag.info.color');
    }

    .p-tag-warn {
        background: dt('tag.warn.background');
        color: dt('tag.warn.color');
    }

    .p-tag-danger {
        background: dt('tag.danger.background');
        color: dt('tag.danger.color');
    }

    .p-tag-secondary {
        background: dt('tag.secondary.background');
        color: dt('tag.secondary.color');
    }

    .p-tag-contrast {
        background: dt('tag.contrast.background');
        color: dt('tag.contrast.color');
    }
`;var Y=["icon"],Z=["*"];function ee(e,o){if(e&1&&u(0,"span",4),e&2){let t=m(2);c(t.cx("icon")),i("ngClass",t.icon)("pBind",t.ptm("icon"))}}function te(e,o){if(e&1&&(D(0),s(1,ee,1,4,"span",3),w()),e&2){let t=m();r(),i("ngIf",t.icon)}}function ne(e,o){}function ae(e,o){e&1&&s(0,ne,0,0,"ng-template")}function oe(e,o){if(e&1&&(y(0,"span",2),s(1,ae,1,0,null,5),v()),e&2){let t=m();c(t.cx("icon")),i("pBind",t.ptm("icon")),r(),i("ngTemplateOutlet",t.iconTemplate||t._iconTemplate)}}var ie={root:({instance:e})=>["p-tag p-component",{"p-tag-info":e.severity==="info","p-tag-success":e.severity==="success","p-tag-warn":e.severity==="warn","p-tag-danger":e.severity==="danger","p-tag-secondary":e.severity==="secondary","p-tag-contrast":e.severity==="contrast","p-tag-rounded":e.rounded}],icon:"p-tag-icon",label:"p-tag-label"},$=(()=>{class e extends G{name="tag";style=L;classes=ie;static \u0275fac=(()=>{let t;return function(n){return(t||(t=f(e)))(n||e)}})();static \u0275prov=h({token:e,factory:e.\u0275fac})}return e})();var J=new C("TAG_INSTANCE"),U=(()=>{class e extends K{componentName="Tag";$pcTag=l(J,{optional:!0,skipSelf:!0})??void 0;bindDirectiveInstance=l(d,{self:!0});onAfterViewChecked(){this.bindDirectiveInstance.setAttrs(this.ptms(["host","root"]))}styleClass;severity;value;icon;rounded;iconTemplate;templates;_iconTemplate;_componentStyle=l($);onAfterContentInit(){this.templates?.forEach(t=>{t.getType()==="icon"&&(this._iconTemplate=t.template)})}get dataP(){return this.cn({rounded:this.rounded,[this.severity]:this.severity})}static \u0275fac=(()=>{let t;return function(n){return(t||(t=f(e)))(n||e)}})();static \u0275cmp=g({type:e,selectors:[["p-tag"]],contentQueries:function(a,n,_){if(a&1&&B(_,Y,4)(_,O,4),a&2){let p;T(p=b())&&(n.iconTemplate=p.first),T(p=b())&&(n.templates=p)}},hostVars:3,hostBindings:function(a,n){a&2&&(M("data-p",n.dataP),c(n.cn(n.cx("root"),n.styleClass)))},inputs:{styleClass:"styleClass",severity:"severity",value:"value",icon:"icon",rounded:[2,"rounded","rounded",P]},features:[E([$,{provide:J,useExisting:e},{provide:H,useExisting:e}]),I([d]),k],ngContentSelectors:Z,decls:5,vars:6,consts:[[4,"ngIf"],[3,"class","pBind",4,"ngIf"],[3,"pBind"],[3,"class","ngClass","pBind",4,"ngIf"],[3,"ngClass","pBind"],[4,"ngTemplateOutlet"]],template:function(a,n){a&1&&(x(),N(0),s(1,te,2,1,"ng-container",0)(2,oe,2,4,"span",1),y(3,"span",2),S(4),v()),a&2&&(r(),i("ngIf",!n.iconTemplate&&!n._iconTemplate),r(),i("ngIf",n.iconTemplate||n._iconTemplate),r(),c(n.cx("label")),i("pBind",n.ptm("label")),r(),A(n.value))},dependencies:[q,z,R,Q,V,d],encapsulation:2,changeDetection:0})}return e})();var W=class e{value=j.required();severity=F(()=>{let o=this.value();return["Approved","Active","Received","Transfer in","OK"].includes(o)?"success":["Pending","Requested","Planning"].includes(o)?"warn":["Rejected","Low","Consumed","Transfer out"].includes(o)?"danger":"secondary"});static \u0275fac=function(t){return new(t||e)};static \u0275cmp=g({type:e,selectors:[["app-status-tag"]],inputs:{value:[1,"value"]},decls:1,vars:2,consts:[[3,"value","severity"]],template:function(t,a){t&1&&u(0,"p-tag",0),t&2&&i("value",a.value())("severity",a.severity())},dependencies:[U],encapsulation:2})};export{W as a};
