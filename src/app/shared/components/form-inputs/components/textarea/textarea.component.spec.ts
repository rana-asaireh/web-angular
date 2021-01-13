import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TextareaComponent } from './textarea.component';
import {
	MissingTranslationHandler,
	TranslateCompiler,
	TranslateLoader,
	TranslateModule, TranslateParser,
	TranslateService,
	TranslateStore,
} from '@ngx-translate/core';

describe('TextareaComponent', () => {
	let component: TextareaComponent;
	let fixture: ComponentFixture<TextareaComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [TextareaComponent],
			imports: [TranslateModule],
			providers: [TranslateService, TranslateStore, TranslateLoader, TranslateCompiler, TranslateParser, MissingTranslationHandler ]
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(TextareaComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
