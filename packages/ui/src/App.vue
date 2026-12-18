<template>
  <h1>Hello World</h1>
  <button @click="sayHello()">问候</button>
</template>

<script setup>
  const sayHello = () => {
    const hello = require('hello-world-npm')
    alert(hello())
  }
</script>
