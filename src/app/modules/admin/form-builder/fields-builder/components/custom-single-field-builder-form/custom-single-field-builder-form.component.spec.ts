import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CustomSingleFieldBuilderFormComponent } from './custom-single-field-builder-form.component';

describe('CustomSingleFieldBuilderFormComponent', () => {
	let component: CustomSingleFieldBuilderFormComponent;
	let fixture: ComponentFixture<CustomSingleFieldBuilderFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [CustomSingleFieldBuilderFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(CustomSingleFieldBuilderFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
