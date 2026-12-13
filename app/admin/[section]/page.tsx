import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import AdminSection from '@/components/AdminSection';
const names=['rates','products','orders','shipping','payments','customers','coupons','banners','pins','settings','audit'];
const access:Record<string,string[]>={rates:['SUPER_ADMIN','MANAGER'],products:['SUPER_ADMIN','MANAGER'],orders:['SUPER_ADMIN','MANAGER','STAFF'],shipping:['SUPER_ADMIN','MANAGER','STAFF'],payments:['SUPER_ADMIN','MANAGER'],customers:['SUPER_ADMIN','MANAGER'],coupons:['SUPER_ADMIN','MANAGER'],banners:['SUPER_ADMIN','MANAGER'],pins:['SUPER_ADMIN','MANAGER'],settings:['SUPER_ADMIN'],audit:['SUPER_ADMIN']};
export default async function AdminSectionPage({params}:{params:Promise<{section:string}>}){const {section}=await params;if(!names.includes(section))redirect('/admin');const session=await getServerSession(authOptions);if(!session?.user?.id)redirect('/account/sign-in');const user=await prisma.user.findUnique({where:{id:session.user.id},select:{role:true}});if(!user||!access[section]?.includes(user.role))redirect('/admin');return <main className="wrap section"><p className="eyebrow" style={{color:'#9b7920'}}>ADMIN · {user.role.replace('_',' ')}</p><h1 className="serif" style={{color:'#0b3d2e',fontWeight:400,textTransform:'capitalize'}}>{section}</h1><AdminSection section={section}/></main>}
