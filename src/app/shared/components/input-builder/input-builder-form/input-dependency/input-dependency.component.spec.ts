import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InputDependencyComponent } from './input-dependency.component';

describe('InputDependencyComponent', () => {
	let component: InputDependencyComponent;
	let fixture: ComponentFixture<InputDependencyComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InputDependencyComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InputDependencyComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
