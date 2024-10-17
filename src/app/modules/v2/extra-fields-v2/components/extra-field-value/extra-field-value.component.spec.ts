import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExtraFieldValueComponent } from './extra-field-value.component';

describe('ExtraFieldValueComponent', () => {
	let component: ExtraFieldValueComponent;
	let fixture: ComponentFixture<ExtraFieldValueComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ExtraFieldValueComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ExtraFieldValueComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
