import nodemailer from "nodemailer";
export function mailConfigured(){
 return Boolean(process.env.SMTP_HOST&&process.env.SMTP_USER&&process.env.SMTP_PASS&&process.env.MAIL_FROM_ADDRESS&&process.env.PORTAL_URL);
}
export async function sendResetMail(email,token){
 if(!mailConfigured())throw new Error("Email delivery is not configured");
 const port=Number(process.env.SMTP_PORT||465);
 const secure=process.env.SMTP_SECURE==="true";
 const url=new URL(process.env.PORTAL_URL.replace(/\/+$/,"")+"/reset-password");
 if(url.protocol!=="https:"&&!(process.env.NODE_ENV!=="production"&&url.hostname==="localhost"))throw new Error("Invalid portal URL");
 url.hash="token="+encodeURIComponent(token);
 const link=url.toString();
 const safe=link.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
 const transport=nodemailer.createTransport({host:process.env.SMTP_HOST,port,secure,requireTLS:!secure,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS},connectionTimeout:10000,greetingTimeout:10000,socketTimeout:15000});
 try{await transport.sendMail({from:{name:process.env.MAIL_FROM_NAME||"LastLink Dating",address:process.env.MAIL_FROM_ADDRESS},to:email,replyTo:process.env.MAIL_REPLY_TO||undefined,subject:"Reset your LastLink password",text:"Reset your password using this link within 30 minutes: "+link+"\nIf you did not request this, ignore this message.",html:'<div style="max-width:560px;margin:auto;font-family:Arial;color:#211a2c"><div style="background:#211a2c;color:white;padding:28px;font-size:28px;font-weight:bold">Last<span style="color:#ec477b">Link</span></div><div style="padding:28px;border:1px solid #eee"><h2>Reset your password</h2><p>We received a request to reset your LastLink password.</p><p><a style="background:#c72b61;color:white;padding:14px 22px;display:inline-block;border-radius:8px;text-decoration:none" href="'+safe+'">Reset my password</a></p><p>This link expires in 30 minutes and can only be used once. If you did not request it, ignore this email.</p></div></div>'});}finally{transport.close();}
}
