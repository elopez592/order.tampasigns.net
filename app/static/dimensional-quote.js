'use strict';
async function sendDimensionalQuote(payload) {
  const session = await fetch('/api/session', {cache:'no-store', credentials:'same-origin'});
  if (!session.ok) throw new Error('Could not start your quote. Refresh the page or contact the shop.');
  const {csrf} = await session.json();
  if (typeof csrf !== 'string' || !csrf) throw new Error('Could not start your quote. Refresh the page or contact the shop.');
  return fetch('/api/custom-requests', {
    method:'POST', credentials:'same-origin',
    headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},
    body:JSON.stringify(payload)
  });
}
if (document.getElementById("sign-quote-form")) {

    (function(){
      var form=document.getElementById("sign-quote-form");
      var status=document.getElementById("form-status");
      var fields=document.getElementById("quote-fields");
      var fallback=document.getElementById("quote-fallback");
      var submit=form.querySelector('button[type="submit"]');
      form.addEventListener("submit",async function(event){
        event.preventDefault();
        if(submit.disabled||!form.reportValidity())return;
        var data=new FormData(form);
        var width=data.get("width");
        var height=data.get("height");
        if(Boolean(width)!==Boolean(height)){
          status.textContent="Enter both width and height, or leave both blank.";
          status.className="form-status error";
          return;
        }
        var preset=(new URLSearchParams(window.location.search).get("preset")||"").trim().slice(0,80);
        var notes=[
          "Preset requested: "+(preset||"Custom project"),
          "Use case: "+data.get("use_case"),
          "Installation setting: "+data.get("location"),
          "Color direction: "+data.get("color_direction"),
          "Color references: "+(data.get("colors")||"Not provided"),
          "Lighting: "+data.get("lighting"),
          "Finish / material preferences: "+(data.get("finish")||"Not provided"),
          "Target budget: "+(data.get("budget")||"Not provided"),
          "Desired completion date: "+(data.get("timeline")||"Not provided"),
          "Business / organization: "+(data.get("company")||"Not provided"),
          "",
          "Project notes:",
          data.get("notes")
        ].join(String.fromCharCode(10));
        if(notes.length>5000){
          status.textContent="Please shorten your project notes or color and finish details.";
          status.className="form-status error";
          return;
        }
        var payload={
          project_type:"3D printed signage — "+(preset||"custom quote"),
          customer_name:data.get("customer_name"),
          customer_email:data.get("customer_email"),
          phone:data.get("phone"),
          quantity:data.get("quantity"),
          notes:notes,
          website:data.get("website"),
          dimensions:width&&height?[{label:"Finished sign",width:width,height:height,quantity:1}]:[]
        };
        submit.disabled=true;
        status.textContent="Sending your request…";
        status.className="form-status";
        try{
          var response=await sendDimensionalQuote(payload);
          var result=await response.json();
          if(!response.ok)throw new Error(result.detail||result.message||"We couldn’t submit the request. Please try again or call (813) 749-4500.");
          status.className="form-status success";
          status.textContent=result.number ? "Request received: "+String(result.number)+". " : "Request received. ";
          var portal=null;
          if(typeof result.portal_url==="string"&&result.portal_url.trim()){
            try{portal=new URL(result.portal_url,"https://orders.tampasigns.net");}catch(error){}
          }
          if(portal&&portal.origin==="https://orders.tampasigns.net"&&!portal.username&&!portal.password){
            var link=document.createElement("a");
            link.href=portal.href;
            link.textContent="Open your private project portal to add artwork or reference photos.";
            status.appendChild(link);
          }else{
            var contact=document.createElement("a");
            contact.href="https://www.tampasigns.net/contact.html";
            contact.textContent="Contact us if you need to send artwork.";
            status.appendChild(contact);
          }
          form.reset();
        }catch(error){
          status.textContent=error.message||"We couldn’t submit the request. Please call (813) 749-4500 or email info@tampasigns.net.";
          status.className="form-status error";
        }finally{
          submit.disabled=false;
        }
      });
      fields.disabled=false;
      submit.disabled=false;
      fields.hidden=false;
      fallback.hidden=true;
    })();
  
}
if (document.getElementById("wrap-form")) {

  (function(){
  const form=document.getElementById('wrap-form'), fields=document.getElementById('wrap-fields'), fallback=document.getElementById('wrap-fallback');
  const button=form.querySelector('button'), status=form.querySelector('[role=status]');
  form.addEventListener('submit',async function(event){
    event.preventDefault();
    if(button.disabled||!form.reportValidity())return;
    const data=new FormData(form);
    const notes=Array.from(form.querySelectorAll('input')).slice(2).filter(input=>input.value.trim()).map(input=>input.labels[0].textContent+' — '+input.value.trim()).join(String.fromCharCode(10));
    button.disabled=true;
    status.textContent='Sending your request…';
    status.className='form-status';
    try {
      const response=await sendDimensionalQuote({project_type:'Architectural wrap',customer_name:data.get('customer_name'),customer_email:data.get('customer_email'),notes:notes,dimensions:[]});
      if(!response.ok)throw Error();
      const result=await response.json();
      status.textContent='Wrap request received. ';
      status.className='form-status success';
      let url=null;
      if(typeof result.portal_url==='string'&&result.portal_url.trim()){
        try{url=new URL(result.portal_url,'https://orders.tampasigns.net');}catch(error){}
      }
      const link=document.createElement('a');
      if(url&&url.origin==='https://orders.tampasigns.net'&&!url.username&&!url.password){
        link.href=url.href;link.textContent='Open your private project portal to add photos.';
      }else{
        link.href='https://www.tampasigns.net/contact.html';link.textContent='Contact us if you need to send photos.';
      }
      status.appendChild(link);
      form.reset();
    } catch {
      status.className='form-status error';
      status.textContent='We could not confirm submission. Call (813) 749-4500 for help.';
    }
    finally {button.disabled=false;}
  });
  fields.disabled=false;
  button.disabled=false;
  fields.hidden=false;
  fallback.hidden=true;
  })();
}
