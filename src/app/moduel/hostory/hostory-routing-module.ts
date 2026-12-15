import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Hostory } from './component/hostory/hostory';
const routes: Routes = [
  {
    path: '',
    component: Hostory
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HostoryRoutingModule { }
