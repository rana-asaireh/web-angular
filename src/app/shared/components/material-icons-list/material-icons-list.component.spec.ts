import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MaterialIconsListComponent } from './material-icons-list.component';

describe('MaterialIconsListComponent', () => {
	let component: MaterialIconsListComponent;
	let fixture: ComponentFixture<MaterialIconsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MaterialIconsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MaterialIconsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
