import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { GoogleSsoComponent } from './login/google-sso/google-sso.component';
import { LoginComponent } from './login/login.component';
import { OneloginComponent } from './login/onelogin/onelogin.component';
import { PageNotFoundComponent } from './page-not-found/page-not-found.component';
import { PermissionDeniedComponent } from './permission-denied/permission-denied.component';
import { InternalServerErrorComponent } from './internal-server-error/internal-server-error.component';
import { AzureComponent } from './login/azure/azure.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'login/:uidb36/:key', component: LoginComponent },
  { path: 'login/google', component: GoogleSsoComponent },
  { path: 'login/onelogin', component: OneloginComponent },
  { path: 'login/azure', component: AzureComponent },
  { path: 'pageNotFound', component: PageNotFoundComponent },
  { path: 'permissionDenied', component: PermissionDeniedComponent },
  { path: 'internalServerError', component: InternalServerErrorComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SystemsRoutingModule { }
