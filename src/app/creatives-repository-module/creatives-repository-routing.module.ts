import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from '../_helper/auth.guard';
import { CreativesRepositoryComponent } from './creatives-repository.component';
import { CreativeDetailComponent } from './creative-detail/creative-detail.component';

const routes: Routes = [
  { path: 'creativesRepository', component: CreativesRepositoryComponent, canActivate: [AuthGuard] },
  { path: 'creativeDetail/:id', component: CreativeDetailComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CreativesRepositoryRoutingModule { }
