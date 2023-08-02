import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { SystemsRoutingModule } from './systems-routing.module';
import { SharedModuleModule } from '../shared-module/shared-module.module';

/* Components */
import { LoginComponent } from './login/login.component';
import { GoogleSsoComponent } from './login/google-sso/google-sso.component';
import { OneloginComponent } from './login/onelogin/onelogin.component';
import { AzureComponent } from './login/azure/azure.component';

@NgModule({
  declarations: [
    LoginComponent,
    GoogleSsoComponent,
    OneloginComponent,
    AzureComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    SharedModuleModule,
    SystemsRoutingModule
  ],
  providers: [] 
})
export class SystemsModule { }
