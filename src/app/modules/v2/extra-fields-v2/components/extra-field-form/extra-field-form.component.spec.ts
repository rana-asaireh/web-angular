import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtraFieldFormComponent } from './extra-field-form.component';

describe('ExtraFieldFormComponent', () => {
	let component: ExtraFieldFormComponent;
	let fixture: ComponentFixture<ExtraFieldFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExtraFieldFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExtraFieldFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
