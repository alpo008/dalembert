<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = ['key', 'value', 'locale', 'comment'];

    public static function getValueByKey(string $key, string $locale = 'en')
    {
        if ($setting = self::where('key', $key)->where('locale', $locale)->first()) {
            return $setting->value;
        }
        return null;
    }
}
