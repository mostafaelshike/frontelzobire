import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Stting } from './component/stting/stting';
const routes: Routes = [
  {
 path: '',
    component: Stting
 }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StingRoutingModule { }
