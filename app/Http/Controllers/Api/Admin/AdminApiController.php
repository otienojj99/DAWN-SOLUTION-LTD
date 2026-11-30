<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Api\ApiController;

/**
 * Base class for admin controllers.
 *
 * Stays empty on purpose — it exists only as a place to add shared admin
 * behaviour (audit logging, role checks in the constructor, response helpers).
 * Children own their own action methods (show, store, update, ...).
 */
abstract class AdminApiController extends ApiController
{
    //
}