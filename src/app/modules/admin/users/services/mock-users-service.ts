import { Observable, of } from 'rxjs';
import {UsersService} from './users.service';
export class MockUsersService extends UsersService{
    getRolesList(): Observable<any> {
        return of({
            "docs": [
                {
                    "permissions": [
                        "5ffd7a75dfbe21006e5039a3",
                        "5ffd7a75dfbe21006e5039a4",
                        "5ffd7a75dfbe21006e5039a5",
                        "5ffd7a75dfbe21006e5039a6",
                        "5ffd7a75dfbe21006e5039a7",
                        "5ffd7a75dfbe21006e5039a8"
                    ],
                    "deleted": false,
                    "_id": "5ffd7a75dfbe21006e5039a9",
                    "name": "super_admin",
                    "createdAt": "2021-01-12T10:31:17.465Z",
                    "updatedAt": "2021-01-12T10:31:17.465Z",
                    "__v": 0
                }
            ],
            "totalDocs": 1,
            "limit": 10,
            "totalPages": 1,
            "page": 1,
            "pagingCounter": 1,
            "hasPrevPage": false,
            "hasNextPage": false,
            "prevPage": null,
            "nextPage": null
        })
    }
    getUsersList(): Observable<any> {
        return of(
            {
                "docs": [
                    {
                        "roles": [
                            {
                                "permissions": [
                                    "5ffd7a75dfbe21006e5039a3",
                                    "5ffd7a75dfbe21006e5039a4",
                                    "5ffd7a75dfbe21006e5039a5",
                                    "5ffd7a75dfbe21006e5039a6",
                                    "5ffd7a75dfbe21006e5039a7",
                                    "5ffd7a75dfbe21006e5039a8"
                                ],
                                "deleted": false,
                                "_id": "5ffd7a75dfbe21006e5039a9",
                                "name": "super_admin",
                                "createdAt": "2021-01-12T10:31:17.465Z",
                                "updatedAt": "2021-01-12T10:31:17.465Z",
                                "__v": 0
                            }
                        ],
                        "deleted": false,
                        "type": "Admin",
                        "_id": "60001aea872f3301b7736a14",
                        "first_name": "Admin",
                        "middle_name": "Admin",
                        "last_name": "Admin",
                        "email": "admin@admin.com",
                        "created_at": "2021-01-14T10:20:26.000Z",
                        "updated_at": "2021-01-14T10:20:26.000Z",
                        "phone_number": "000000000",
                        "mobile_number": "000000000",
                        "last_login_date": "2021-01-14T10:20:26.000Z",
                        "login_count": 0,
                        "confirmed": true,
                        "confirmation_token": "aaaaaa",
                        "reset_password_token": "aaaaaa",
                        "reset_password_sent_at": null,
                        "last_sign_in_ip": "123.123.123",
                        "preferred_lang": "Arabic",
                        "__v": 0
                    },
                    {
                        "roles": [
                            {
                                "permissions": [
                                    "5ffd7a75dfbe21006e5039a3",
                                    "5ffd7a75dfbe21006e5039a4",
                                    "5ffd7a75dfbe21006e5039a5",
                                    "5ffd7a75dfbe21006e5039a6",
                                    "5ffd7a75dfbe21006e5039a7",
                                    "5ffd7a75dfbe21006e5039a8"
                                ],
                                "deleted": false,
                                "_id": "5ffd7a75dfbe21006e5039a9",
                                "name": "super_admin",
                                "createdAt": "2021-01-12T10:31:17.465Z",
                                "updatedAt": "2021-01-12T10:31:17.465Z",
                                "__v": 0
                            }
                        ],
                        "deleted": false,
                        "type": "Admin",
                        "_id": "60002050494ddd00065c115a",
                        "first_name": "Admin",
                        "middle_name": "Admin",
                        "last_name": "Admin",
                        "email": "admiwn@admin.com",
                        "created_at": "2021-01-14T10:20:26.000Z",
                        "updated_at": "2021-01-14T10:20:26.000Z",
                        "phone_number": "000000000",
                        "mobile_number": "000000000",
                        "last_login_date": "2021-01-14T10:20:26.000Z",
                        "login_count": 0,
                        "confirmed": true,
                        "confirmation_token": "aaaaaa",
                        "reset_password_token": "aaaaaa",
                        "reset_password_sent_at": null,
                        "last_sign_in_ip": "123.123.123",
                        "preferred_lang": "Arabic",
                        "__v": 0
                    },
                    {
                        "roles": [
                            {
                                "permissions": [
                                    "5ffd7a75dfbe21006e5039a3",
                                    "5ffd7a75dfbe21006e5039a4",
                                    "5ffd7a75dfbe21006e5039a5",
                                    "5ffd7a75dfbe21006e5039a6",
                                    "5ffd7a75dfbe21006e5039a7",
                                    "5ffd7a75dfbe21006e5039a8"
                                ],
                                "deleted": false,
                                "_id": "5ffd7a75dfbe21006e5039a9",
                                "name": "super_admin",
                                "createdAt": "2021-01-12T10:31:17.465Z",
                                "updatedAt": "2021-01-12T10:31:17.465Z",
                                "__v": 0
                            }
                        ],
                        "deleted": false,
                        "type": "Admin",
                        "_id": "60002057494ddd00065c115c",
                        "first_name": "Admin",
                        "middle_name": "Admin",
                        "last_name": "Admin",
                        "email": "admiwn@wadmin.com",
                        "created_at": "2021-01-14T10:20:26.000Z",
                        "updated_at": "2021-01-14T10:20:26.000Z",
                        "phone_number": "000000000",
                        "mobile_number": "000000000",
                        "last_login_date": "2021-01-14T10:20:26.000Z",
                        "login_count": 0,
                        "confirmed": true,
                        "confirmation_token": "aaaaaa",
                        "reset_password_token": "aaaaaa",
                        "reset_password_sent_at": null,
                        "last_sign_in_ip": "123.123.123",
                        "preferred_lang": "Arabic",
                        "__v": 0
                    },
                    {
                        "roles": [
                            {
                                "permissions": [
                                    "5ffd7a75dfbe21006e5039a3",
                                    "5ffd7a75dfbe21006e5039a4",
                                    "5ffd7a75dfbe21006e5039a5",
                                    "5ffd7a75dfbe21006e5039a6",
                                    "5ffd7a75dfbe21006e5039a7",
                                    "5ffd7a75dfbe21006e5039a8"
                                ],
                                "deleted": false,
                                "_id": "5ffd7a75dfbe21006e5039a9",
                                "name": "super_admin",
                                "createdAt": "2021-01-12T10:31:17.465Z",
                                "updatedAt": "2021-01-12T10:31:17.465Z",
                                "__v": 0
                            }
                        ],
                        "deleted": false,
                        "type": "Admin",
                        "_id": "6000205c494ddd00065c115e",
                        "first_name": "Admin",
                        "middle_name": "Admin",
                        "last_name": "Admin",
                        "email": "admiwn@admiqn.com",
                        "created_at": "2021-01-14T10:20:26.000Z",
                        "updated_at": "2021-01-14T10:20:26.000Z",
                        "phone_number": "000000000",
                        "mobile_number": "000000000",
                        "last_login_date": "2021-01-14T10:20:26.000Z",
                        "login_count": 0,
                        "confirmed": true,
                        "confirmation_token": "aaaaaa",
                        "reset_password_token": "aaaaaa",
                        "reset_password_sent_at": null,
                        "last_sign_in_ip": "123.123.123",
                        "preferred_lang": "Arabic",
                        "__v": 0
                    }
                ],
                "totalDocs": 5,
                "limit": 4,
                "totalPages": 2,
                "page": 1,
                "pagingCounter": 1,
                "hasPrevPage": false,
                "hasNextPage": true,
                "prevPage": null,
                "nextPage": 2
            }
        );
    }
}
