import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextBoxComponent } from './text-box.component';
import {
	TranslateCompiler,
	TranslateLoader,
	TranslateModule,
	TranslateService,
	TranslateStore,
} from '@ngx-translate/core';

describe('TextBoxComponent', () => {
	let component: TextBoxComponent;
	let fixture: ComponentFixture<TextBoxComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TextBoxComponent],
			imports: [TranslateModule],
			providers: [TranslateService, TranslateStore, TranslateLoader, TranslateCompiler]
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TextBoxComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
