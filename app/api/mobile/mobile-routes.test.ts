import{beforeEach,describe,expect,it,vi}from'vitest';
const mocks=vi.hoisted(()=>({findUser:vi.fn(),createRefresh:vi.fn(),allow:vi.fn(),verifyPassword:vi.fn(),requireMobile:vi.fn(),countOrders:vi.fn(),findOrders:vi.fn(),transaction:vi.fn()}));
vi.mock('@/lib/prisma',()=>({prisma:{user:{findUnique:mocks.findUser},mobileRefreshToken:{create:mocks.createRefresh},order:{count:mocks.countOrders,findMany:mocks.findOrders}}}));
vi.mock('@/lib/rate-limit',()=>({allowRequest:mocks.allow,clientIp:()=> 'test-ip'}));
vi.mock('@/lib/password',()=>({verifyPassword:mocks.verifyPassword}));
vi.mock('@/lib/mobile-auth',()=>({requireMobile:mocks.requireMobile}));
vi.mock('@/lib/audit',()=>({writeAudit:vi.fn()}));
vi.mock('@/lib/email',()=>({sendOrderEmail:vi.fn()}));
import{POST as login}from'./login/route';
import{GET as listOrders}from'./orders/route';
import{PATCH as changeStatus}from'./orders/[id]/route';
const manager={id:'u-manager',email:'manager@example.com',name:'Shop Manager',phone:'9000000000',role:'MANAGER',passwordHash:'hash'};
const request=(url:string,method:string,body?:unknown)=>new Request(url,{method,headers:{'Content-Type':'application/json'},...(body?{body:JSON.stringify(body)}:{})});
beforeEach(()=>{process.env.MOBILE_JWT_ACCESS_SECRET='test-access-secret-at-least-32-characters';process.env.MOBILE_JWT_REFRESH_SECRET='test-refresh-secret-at-least-32-characters';mocks.allow.mockResolvedValue(true);mocks.verifyPassword.mockResolvedValue(true);mocks.findUser.mockResolvedValue(manager);mocks.createRefresh.mockResolvedValue({id:'refresh'});mocks.requireMobile.mockResolvedValue({user:{id:manager.id,role:'MANAGER'}});mocks.countOrders.mockResolvedValue(1);mocks.findOrders.mockResolvedValue([{id:'ord-1',orderNumber:'VD-TEST-1',status:'PACKED'}])});
describe('mobile login route',()=>{
 it('issues access and refresh JWTs to a valid manager',async()=>{const response=await login(request('https://vishwakarmadesigns.in/api/mobile/login','POST',{email:manager.email,password:'correct',rememberMe:true}));const data=await response.json();expect(response.status).toBe(200);expect(data.accessToken.split('.')).toHaveLength(3);expect(data.refreshToken.split('.')).toHaveLength(3);expect(data.user.role).toBe('MANAGER');expect(mocks.createRefresh).toHaveBeenCalledOnce()});
 it('rejects an incorrect password without creating a refresh session',async()=>{mocks.verifyPassword.mockResolvedValue(false);const response=await login(request('https://vishwakarmadesigns.in/api/mobile/login','POST',{email:manager.email,password:'wrong'}));expect(response.status).toBe(401);expect(mocks.createRefresh).not.toHaveBeenCalled()});
 it('rejects customer accounts',async()=>{mocks.findUser.mockResolvedValue({...manager,role:'CUSTOMER'});const response=await login(request('https://vishwakarmadesigns.in/api/mobile/login','POST',{email:manager.email,password:'correct'}));expect(response.status).toBe(403)});
 it('rate-limits repeated login attempts',async()=>{mocks.allow.mockResolvedValue(false);const response=await login(request('https://vishwakarmadesigns.in/api/mobile/login','POST',{email:manager.email,password:'correct'}));expect(response.status).toBe(429);expect(mocks.findUser).not.toHaveBeenCalled()});
});
describe('mobile orders list route',()=>{
 it('filters, searches, and returns paged orders',async()=>{const response=await listOrders(request('https://vishwakarmadesigns.in/api/mobile/orders?status=PACKED&search=123&page=2&pageSize=10','GET'));const data=await response.json();expect(response.status).toBe(200);expect(data.total).toBe(1);expect(data.page).toBe(2);expect(mocks.findOrders).toHaveBeenCalledWith(expect.objectContaining({where:expect.objectContaining({status:'PACKED',OR:expect.arrayContaining([{orderNumber:{contains:'123',mode:'insensitive'}}])}),skip:10,take:10}))});
 it('rejects unknown status filters',async()=>{const response=await listOrders(request('https://vishwakarmadesigns.in/api/mobile/orders?status=NOT_A_STATUS','GET'));expect(response.status).toBe(400);expect(mocks.findOrders).not.toHaveBeenCalled()});
 it('requires an authenticated staff account',async()=>{mocks.requireMobile.mockResolvedValue({error:new Response(JSON.stringify({error:'unauthorized'}),{status:401})});const response=await listOrders(request('https://vishwakarmadesigns.in/api/mobile/orders','GET'));expect(response.status).toBe(401)});
 it('rejects an illegal status before touching an order',async()=>{mocks.requireMobile.mockResolvedValue({user:{id:manager.id,role:'STAFF'}});const response=await changeStatus(request('https://vishwakarmadesigns.in/api/mobile/orders/ord-1','PATCH',{status:'SHIPPED'}),{params:Promise.resolve({id:'ord-1'})});expect(response.status).toBe(400);expect(mocks.transaction).not.toHaveBeenCalled()});
});
