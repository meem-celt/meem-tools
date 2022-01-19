import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SimulationComponent } from './simulation/simulation.component';
import { AuthGuard } from '../_helper/auth.guard';
import { CreateSimulationComponent } from './simulation/create-simulation/create-simulation.component';
import { SimulationDetailsComponent } from './simulation/simulation-details/simulation-details.component';

const routes: Routes = [
  { path: '', component: SimulationComponent },
  { path: 'createSimulation', component: CreateSimulationComponent, canActivate: [AuthGuard]  },
  { path: 'simulationDetails/:id', component: SimulationDetailsComponent, canActivate: [AuthGuard] },
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  declarations: [],
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SimulationRoutingModule { }