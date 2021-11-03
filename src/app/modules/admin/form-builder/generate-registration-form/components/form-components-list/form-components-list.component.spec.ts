import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormComponentsListComponent } from './form-components-list.component';

describe('FormComponentsListComponent', () => {
	let component: FormComponentsListComponent;
	let fixture: ComponentFixture<FormComponentsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FormComponentsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FormComponentsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
