function userpilotInitiator()
{
var o={version:"0.755",endpoint:"api.userpilot.io/socket/"};
return window.userpilotCallMethods={identify:[],locale:[],group:[],anonymous:[],reload:[],track:[],trigger:[],end:[],reset:[],clean:[],getData:[],suppress:[],on:[],off:[],once:[],log:[],theme:[]},
window.userpilot={
init:function(){var n;for(n in window.userpilotSettings||(window.userpilotSettings={}),o)window.userpilotSettings.hasOwnProperty(n)||(window.userpilotSettings[n]=o[n]);																				 
var t=document.createElement("script");t.src="https://js.userpilot.io/sdk/version/"+window.userpilotSettings.version+"/app.js",
document.querySelector("head").appendChild(t)},
identify:function(o,n){window.userpilotCallMethods.identify.push({userid:o,data:n})},
locale:function(o){window.userpilotCallMethods.locale.push({data:o})},
group:function(o,n){window.userpilotCallMethods.group.push({companyId:o,data:n})},
reload:function(o){window.userpilotCallMethods.reload.push({events:o})},
log:function(){window.userpilotCallMethods.log.push({log:1})},
end:function(o){window.userpilotCallMethods.end.push({content:o})},
track:function(o,n){window.userpilotCallMethods.track.push({title:o,meta:n})},
trigger:function(o){window.userpilotCallMethods.trigger.push({token:o})},
anonymous:function(){window.userpilotCallMethods.anonymous.push({anonymous:1})},
reset:function(){window.userpilotCallMethods.reset.push({reset:1})},
isRunning:function(){return{}},
suppress:function(){window.userpilotCallMethods.suppress.push({suppress:1})},
clean:function(){window.userpilotCallMethods.clean.push({clean:1})},
on:function(o,n){window.userpilotCallMethods.on.push({name:o,fn:n})},
off:function(o){window.userpilotCallMethods.off.push({name:o})},
once:function(o,n){window.userpilotCallMethods.once.push({name:o,fn:n})},
theme:function(o){window.userpilotCallMethods.theme.push({name:o})}},
window.userpilot
}
var userpilotInitiatorSDK=new userpilotInitiator;