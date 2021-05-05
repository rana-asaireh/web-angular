import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';

import { DictionaryRoutingModule } from './dictionary-routing.module';
import { DictionaryListComponent } from './dictionary-list/dictionary-list.component';
import { ReactiveFormsModule } from '@angular/forms';
import { CreateDictionaryComponent } from './create-dictionary/create-dictionary.component';

@NgModule({
	declarations: [DictionaryListComponent, CreateDictionaryComponent],
	imports: [CommonModule, DictionaryRoutingModule, SharedModule, ReactiveFormsModule],
})
export class DictionaryModule {}
