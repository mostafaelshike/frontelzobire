import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Consulting } from './component/consulting/consulting';
const routes: Routes = [
  {
    path: '',
    component: Consulting
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ConsultingRoutingModule { }
