import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DropletInfoListComponent } from './droplet-info-list.component';

describe('DropletInfoListComponent', () => {
	let component: DropletInfoListComponent;
	let fixture: ComponentFixture<DropletInfoListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DropletInfoListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DropletInfoListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
