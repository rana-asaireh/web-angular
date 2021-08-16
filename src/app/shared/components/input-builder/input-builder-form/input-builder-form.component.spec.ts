import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InputBuilderFormComponent } from './input-builder-form.component';

describe('InputBuilderFormComponent', () => {
	let component: InputBuilderFormComponent;
	let fixture: ComponentFixture<InputBuilderFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InputBuilderFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InputBuilderFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
