import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { CatogeryRoutingModule } from './catogery-routing-module';
import { Catogery } from './component/catogery/catogery';
import { Pagination } from '../../shared/pagination/pagination';


@NgModule({
  declarations: [
    Catogery
  ],
  imports: [
    CommonModule,
    FormsModule,
    CatogeryRoutingModule,
    Pagination
  ]
})
export class CatogeryModule { }
