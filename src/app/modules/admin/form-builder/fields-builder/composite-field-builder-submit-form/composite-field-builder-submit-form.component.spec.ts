import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CompositeFieldBuilderSubmitFormComponent } from './composite-field-builder-submit-form.component';

describe('CompositeFieldBuilderSubmitFormComponent', () => {
	let component: CompositeFieldBuilderSubmitFormComponent;
	let fixture: ComponentFixture<CompositeFieldBuilderSubmitFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CompositeFieldBuilderSubmitFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CompositeFieldBuilderSubmitFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
