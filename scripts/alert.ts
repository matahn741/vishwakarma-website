import { notifyOwner } from '../lib/alerts';
async function main() {
const subject=process.argv[2]||'Vishwakarma Designs deployment alert',message=process.argv[3]||'A deployment failed its post-deploy smoke test.';
if(!await notifyOwner(subject,message)){console.error('No alert channel is configured.');process.exitCode=1}
}
main().catch((error)=>{console.error(error instanceof Error?error.message:'Alert failed.');process.exitCode=1});
