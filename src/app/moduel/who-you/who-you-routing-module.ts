import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WhoYou } from './component/who-you/who-you';
const routes: Routes = [
  {
    path: '',
    component: WhoYou
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WhoYouRoutingModule { }
