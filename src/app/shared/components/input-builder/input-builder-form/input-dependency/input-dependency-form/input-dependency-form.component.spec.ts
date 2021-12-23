import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InputDependencyFormComponent } from './input-dependency-form.component';

describe('InputDependencyFormComponent', () => {
	let component: InputDependencyFormComponent;
	let fixture: ComponentFixture<InputDependencyFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InputDependencyFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InputDependencyFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
