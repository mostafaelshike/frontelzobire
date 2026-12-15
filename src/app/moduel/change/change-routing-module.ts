import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Change } from './component/change/change';
const routes: Routes = [
  {
    path: '',
    component: Change
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ChangeRoutingModule { }
