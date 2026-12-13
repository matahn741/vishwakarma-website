import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
const sections=[['Dashboard','/admin'],['Rates','/admin/rates'],['Products','/admin/products'],['Orders','/admin/orders'],['Shipping','/admin/shipping'],['Payments','/admin/payments'],['Customers','/admin/customers'],['Coupons','/admin/coupons'],['Banners','/admin/banners'],['Serviceable PINs','/admin/pins'],['Settings','/admin/settings'],['Audit log','/admin/audit']];
export default async function AdminHome(){
 const session=await getServerSession(authOptions);if(!session?.user?.id)redirect('/account/sign-in');
 const user=await prisma.user.findUnique({where:{id:session.user.id},select:{role:true}});if(!user||!['SUPER_ADMIN','MANAGER','STAFF'].includes(user.role))redirect('/account/sign-in');
 const isSuper=user.role==='SUPER_ADMIN';const start=new Date();start.setHours(0,0,0,0);
 const metrics=isSuper?await Promise.all([prisma.order.aggregate({where:{createdAt:{gte:start},paymentStatus:'PAID'},_sum:{subtotal:true}}),prisma.order.count({where:{createdAt:{gte:start}}}),prisma.product.findMany({where:{active:true,stock:{lte:5}},select:{name:true,stock:true},orderBy:{stock:'asc'},take:10})]):null;
 const allowed=(path:string)=>isSuper||(['/admin','/admin/orders','/admin/shipping'].includes(path))||(user.role==='MANAGER'&&path!=='/admin/settings'&&path!=='/admin/audit');
 return <main className="wrap section"><div className="eyebrow" style={{color:'#9b7920'}}>VISHWAKARMA DESIGNS · {user.role.replace('_',' ')}</div><h1 className="serif" style={{color:'#0b3d2e',fontWeight:400}}>Admin workspace</h1>
 {metrics&&<><div style={{display:'flex',gap:12,flexWrap:'wrap',margin:'24px 0'}}>{[['Today’s sales',`₹${Number(metrics[0]._sum.subtotal||0).toLocaleString('en-IN')}`],['Today’s orders',String(metrics[1])],['Low stock',String(metrics[2].length)]].map(([a,b])=><div key={a} style={{background:'#f6f2e8',padding:20,minWidth:170}}><small>{a}</small><h2>{b}</h2></div>)}</div><h2>Low-stock alerts</h2>{metrics[2].length?metrics[2].map(p=><p key={p.name}>{p.name} · {p.stock} in stock</p>):<p>All active products have more than five units.</p>}</>}
 <nav style={{display:'flex',gap:10,flexWrap:'wrap',margin:'24px 0'}}>{sections.filter(([,path])=>allowed(path)).map(([name,path])=><a className="button outline" key={path} href={path}>{name}</a>)}</nav><p className="muted">Your current role is {user.role.replace('_',' ')}. Admin pages and APIs check your database role.</p></main>
}
