import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AuthGuard } from '../_helper/auth.guard';
import { CreativesRepositoryDetailComponent } from './creatives-repository-detail/creatives-repository-detail.component';
import { CreativesRepositoryComponent } from './creatives-repository/creatives-repository.component';

const routes: Routes = [
  {path: 'creativesRepository', component: CreativesRepositoryComponent },
  {path: 'creativesRepositoryDetail/:id', component: CreativesRepositoryDetailComponent, canActivate: [AuthGuard] },
  {path: '**', redirectTo: 'login'}
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CreativesRepositoryRoutingModule { }
